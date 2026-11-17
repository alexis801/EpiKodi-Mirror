# ADR 007 — Architecture du système d'extensions

- **Statut :** Proposed (à valider)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le cahier des charges demande un système d'extensions développé par l'équipe. Une extension doit pouvoir ajouter une source de médias ou un widget à la page d'accueil. Elle doit déclarer ses permissions et pouvoir être installée, désactivée ou désinstallée sans redémarrer l'application.

Le cahier des charges demande également que chaque extension s'exécute dans un processus séparé.

## Options envisagées

1. **Extensions dans le processus principal** : simples à développer, mais une extension défaillante peut affecter l'application.
2. **Extensions dans des processus séparés** : meilleure isolation, mais communication plus complexe.
3. **Extensions dans une WebView isolée** : utile pour du contenu UI, mais ne répond pas seule au besoin d'isoler les traitements backend.

## Décision proposée

Exécuter chaque extension dans un **processus séparé** et communiquer avec elle via un protocole IPC (*Inter-Process Communication*, communication entre processus) documenté.

Chaque extension devra fournir un manifeste JSON contenant au minimum :
- son identifiant et sa version ;
- son nom et sa description ;
- le point d'entrée ;
- les permissions demandées ;
- la version de l'API d'extensions compatible.

L'hôte devra vérifier les permissions avant d'autoriser une opération. Les extensions ne devront pas accéder librement aux ressources du media center.

## Conséquences

### Positives
- Une extension qui plante ne doit pas faire tomber le processus principal.
- Les permissions peuvent être contrôlées par l'hôte.
- Le contrat d'extension peut évoluer via des versions d'API.

### Négatives et risques
- Le protocole IPC et le cycle de vie des processus sont à développer.
- Il faut gérer les timeouts, les erreurs, les arrêts forcés et les extensions incompatibles.
- Un processus séparé n'est pas, à lui seul, une sandbox de sécurité complète.

## Validation nécessaire

Démontrer l'installation, le lancement, l'appel d'une capacité autorisée, le refus d'une capacité non autorisée, la désactivation et la désinstallation sans redémarrer le media center.
