# Changelog

Les changements notables de Vidora sont consignés ici. Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le versionnement suit [SemVer](https://semver.org/lang/fr/).

## [Unreleased]

### Modifié
- Documentation réorganisée en français sous `docs/user`, `docs/technical`, `docs/technical/adr` et `docs/extensions`.

### Ajouté
- Prototype Tauri plein écran avec backend NestJS embarqué en sidecar Node SEA et contrôle de santé HTTP local.
- Contrôle de santé backend testé et arrêt HTTP protégé par un jeton.
- Build Linux Tauri ajouté à la CI avec publication du paquet `.deb` en artefact.

### À venir
- Intégration de libmpv, médiathèque SQLite et scan des sources.
- Reconnaissance des noms de fichiers et enrichissement des métadonnées.
- Validation du paquet Linux et de l'ouverture de l'application sur une machine Linux.

## [0.1.0] - 2026-12-15

Socle du projet : stack, documentation et outillage du dépôt.

### Ajouté
- Documentation de la stack cible et des décisions d'architecture dans les ADR.
- Démarrage du socle frontend et backend avec Docker Compose.
- CI GitHub Actions sur chaque pull request : lint, vérification du formatage, tests et build du backend et du frontend.
- Premier test backend (compilation du module racine).
- Prettier dans le frontend, avec un script de vérification du formatage dans les deux projets.
- Modèles d'issue (bug, fonctionnalité) et de pull request.
- README complet : capture, prérequis, installation, lancement, tests et badge CI.
- Stratégie de branches et règles de versionnement dans le guide de contribution.

### Modifié
- Stack cible définie pour un media center Linux : Tauri 2/Rust, React/TypeScript, NestJS et libmpv.
- Base de données choisie : SQLite avec Prisma ORM 7, à la place de PostgreSQL. SQLite convient au catalogue local, fonctionne hors connexion et ne nécessite pas de serveur à maintenir. La base métier et ses migrations restent à implémenter.
- README, documentation technique et guide de contribution alignés sur le socle présent et la stack cible.
- Licence attribuée aux membres de l'équipe.
- `.env.example` du backend limité aux variables réellement utilisées (`PORT`).

### Supprimé
- PostgreSQL, son conteneur et le schéma de base hérités de l'ancien dashboard.
- Authentification OAuth, comptes, rôles, widgets et écrans de connexion/inscription associés.

[Unreleased]: https://github.com/alexis801/EpiKodi-Mirror/compare/v0.1.0...dev
[0.1.0]: https://github.com/alexis801/EpiKodi-Mirror/releases/tag/v0.1.0
