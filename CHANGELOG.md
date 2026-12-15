# Changelog

Les modifications notables de Vidora sont consignées ici. Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le versionnement suit [SemVer](https://semver.org/lang/fr/).

## [Unreleased]

### Modifié
- Choix de la base fixé à SQLite avec Prisma ORM 7 et documenté dans l'ADR 003.
- README, documentation technique et guide de contribution alignés sur le socle réellement présent.
- Docker Compose limité aux services frontend et backend de développement.

### Supprimé
- Base PostgreSQL, schéma SQL de l'ancien dashboard et configuration Prisma 8 RC/PostgreSQL.
- Comptes, rôles, widgets utilisateur et authentification OAuth de l'ancien dashboard.
- Écrans de connexion et d'inscription associés.

### En cours
- Application desktop Tauri, intégration de libmpv, médiathèque SQLite et scan des sources.
- CI GitHub Actions et génération automatique d'un paquet Linux.
