# ADR 007 — Architecture du système d'extensions

- **Statut :** Acceptée (isolation réseau à valider)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le cahier des charges demande un système d'extensions conçu par l'équipe : réutiliser le mécanisme d'un navigateur ou d'un framework ne suffit pas. Une extension doit pouvoir au minimum **ajouter une source de médias** et **afficher un élément sur l'écran d'accueil**.

L'utilisateur installe une extension depuis un fichier, la désactive ou la désinstalle sans redémarrer ni recompiler le produit. Chaque extension déclare ses permissions, que l'utilisateur voit et accepte à l'installation ; tout le reste est refusé. Une extension tourne dans un processus séparé : si elle plante ou se bloque, elle est arrêtée sans affecter le centre multimédia, et l'utilisateur est prévenu.

## Options envisagées

1. **Extensions dans le processus du serveur** : simples, mais une extension défaillante peut faire planter le centre multimédia.
2. **Processus séparés + IPC** : isolation des pannes et contrôle des accès par l'hôte.
3. **Extensions en WebView isolée** : utile pour de l'affichage, mais ne couvre pas les traitements (sources de médias).

## Décision

Chaque extension est un programme **Node.js** exécuté dans un **processus séparé**, lancé par l'hôte d'extensions du serveur NestJS. Elle communique avec l'hôte par **IPC** (canal de messages de `child_process.fork`), avec des messages JSON définis par un protocole versionné.

### Paquet et manifeste

Une extension est une archive contenant un manifeste `manifest.json` et son code :

| Champ | Rôle |
|---|---|
| `id`, `name`, `version`, `author`, `description` | Identité de l'extension |
| `type` | `source` ou `widget` |
| `main` | Point d'entrée |
| `apiVersion` | Version du protocole d'extensions compatible |
| `permissions` | Ex. `network`, `library:read`, `storage` |

Le manifeste est validé par un JSON Schema à l'installation.

### Capacités
- **Source de médias** : l'extension renvoie un catalogue (titres, métadonnées, adresses de lecture). L'hôte l'intègre à la médiathèque et la lecture passe par libmpv.
- **Module d'accueil (`widget`)** : l'extension renvoie une **description déclarative** (texte, icône, liste…) que l'interface affiche avec le thème et les règles d'accessibilité du produit. Une extension ne fournit jamais de HTML ni de script exécuté dans l'interface.

### Permissions et isolation
- L'hôte n'expose que les capacités accordées. Toute demande hors permissions est refusée et journalisée.
- Les extensions n'accèdent jamais directement à la base SQLite ni au trousseau.
- Le processus est lancé avec le **modèle de permissions de Node.js** (`--permission`), limité à son propre dossier.
- Chaque appel a un délai maximal et l'hôte surveille le processus (signal de vie). Une extension bloquée ou plantée est arrêtée, marquée en erreur, et l'utilisateur est prévenu.

### Point à valider
Le modèle de permissions de Node.js ne restreint pas l'accès réseau dans toutes les versions. Selon la version embarquée, la permission `network` sera appliquée par Node.js, par un mécanisme système, ou documentée comme limite connue.

## Conséquences

### Positives
- Une extension qui plante ne fait pas tomber le centre multimédia.
- Les accès sont contrôlés par l'hôte et visibles par l'utilisateur.
- Le protocole versionné permet de faire évoluer l'API sans casser les extensions existantes.

### Négatives et risques
- Protocole IPC, cycle de vie, délais et erreurs à développer et tester.
- Un processus séparé n'est pas, à lui seul, une sandbox complète.
- Chaque extension coûte un processus Node.js en mémoire.

## Validation

Tests automatisés : installation, activation, appel d'une capacité autorisée, refus d'une capacité non autorisée, extension qui plante, extension qui boucle à l'infini, désactivation et désinstallation sans redémarrage. Démonstration avec les deux extensions livrées (une source de contenus, un module d'accueil).
