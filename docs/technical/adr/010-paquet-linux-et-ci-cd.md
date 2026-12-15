# ADR 010 — Paquet Linux et intégration continue

- **Statut :** Acceptée (prototype `.deb` intégré ; validation sur une installation Linux propre à compléter)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le projet doit vérifier les changements par intégration continue et produire un paquet Linux installable. Le paquet doit contenir l'application Tauri et son interface React, ainsi que le serveur NestJS exécuté sans exiger Node.js sur la machine de l'utilisateur.

## Options envisagées

1. **Paquet `.deb`** généré par Tauri : installation avec `apt` et dépendances système déclarées.
2. **AppImage** : fichier autonome, mais les bibliothèques nécessaires doivent être embarquées.
3. **Flatpak** : exécution isolée, avec des permissions à configurer pour les partages réseau et le trousseau.

## Décision

Construire un paquet **`.deb` avec le bundler Tauri**. Le serveur NestJS est regroupé dans un exécutable Node SEA 24 utilisé comme processus auxiliaire (*sidecar*). Une AppImage pourra être étudiée ensuite.

Le paquet actuel déclare la dépendance à WebKitGTK. Les dépendances à libmpv et libsecret seront ajoutées quand ces fonctions seront intégrées au produit.

## Pipeline GitHub Actions

La CI s'exécute sur les pull requests et les push vers `main` et `dev` :

- backend : installation, oxlint, vérification Prettier, tests Vitest et compilation ;
- frontend : installation, oxlint, vérification Prettier et compilation ;
- desktop : compilation du paquet Linux `.deb` avec le backend Node SEA, puis téléversement en artefact.

La compilation desktop tourne sur Ubuntu 24.04. La configuration de protection des branches doit rendre les vérifications CI obligatoires.

## Conséquences

### Positives
- Paquet installable avec les outils Debian/Ubuntu.
- Interface, application native et backend distribués ensemble.
- Le paquet est produit par la CI et disponible comme artefact de build.

### Négatives et risques
- Le `.deb` cible Debian et Ubuntu ; les autres distributions demanderont un autre format.
- Node SEA, esbuild et postject doivent rester compatibles avec Node 24.
- libmpv et libsecret ne sont pas encore embarqués ; leur intégration exigera la mise à jour des dépendances du paquet.

## Validation

La CI compile le paquet `.deb`. Son installation et le démarrage de l'application sur une installation Ubuntu propre, sans Node.js, restent à valider.
