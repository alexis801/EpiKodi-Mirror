# Changelog

Les changements notables de Vidora sont consignés ici. Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le versionnement suit [SemVer](https://semver.org/lang/fr/).

## [Unreleased]

### Ajouté
- Documentation de la stack cible et des décisions d'architecture dans les ADR.
- Démarrage du socle frontend et backend avec Docker Compose.

### Modifié
- Stack cible définie pour un media center Linux : Tauri 2/Rust, React/TypeScript, NestJS et libmpv.
- Base de données choisie : SQLite avec Prisma ORM 7, à la place de PostgreSQL. SQLite convient au catalogue local, fonctionne hors connexion et ne nécessite pas de serveur à maintenir. La base métier et ses migrations restent à implémenter.
- README, documentation technique et guide de contribution alignés sur le socle présent et la stack cible.

### Supprimé
- PostgreSQL, son conteneur et le schéma de base hérités de l'ancien dashboard.
- Authentification OAuth, comptes, rôles, widgets et écrans de connexion/inscription associés.

### À venir
- Application desktop Tauri, intégration de libmpv, médiathèque SQLite et scan des sources.
- CI GitHub Actions et génération automatique d'un paquet Linux.
