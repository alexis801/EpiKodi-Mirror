# Choix technologiques — Vidora

Ce document décrit la stack retenue et distingue les choix d'architecture de leur état d'implémentation. Le dépôt contient React/Vite, NestJS et le prototype desktop Tauri avec son sidecar Node SEA. La base métier, le scan et la lecture restent à construire.

## Choix de la base de données

**Décision : SQLite avec Prisma ORM 7**, selon l'ADR [003](Adr/003-base-de-donnees.md).

Vidora s'exécute sur le PC du salon. Son catalogue est local, l'usage doit fonctionner hors connexion et aucun serveur de base de données ne doit être installé ou maintenu par l'utilisateur. SQLite stocke les données dans un fichier local et convient à ce modèle mono-instance. Prisma ORM 7 fournit le schéma typé et les migrations, avec un adaptateur SQLite `better-sqlite3`.

PostgreSQL ajouterait un service et une configuration réseau sans avantage utile pour le périmètre actuel. Il deviendrait pertinent si Vidora évoluait vers un serveur multi-utilisateur ou un catalogue partagé entre plusieurs media centers. L'API du produit reste le seul point d'accès distant : la télécommande ne se connecte pas à SQLite.

Les médias restent dans leurs dossiers d'origine. SQLite contient les sources, les chemins, les informations reconnues, les métadonnées et l'état de lecture. Les images sont conservées dans le cache de l'application. La base et le cache résident dans les répertoires de données et de cache de l'utilisateur Linux.

## Stack cible

| Domaine | Choix | Motif |
|---|---|---|
| Application de salon | Tauri 2 + Rust | Application Linux légère, accès natif et intégration de libmpv |
| Interface | React + TypeScript + Vite | Base UI existante, composants partagés et page web pour la télécommande |
| Backend local | NestJS + TypeScript | Modules séparés pour médiathèque, API, lecture et extensions |
| Runtime backend | Node SEA 24 compilé depuis NestJS avec esbuild et postject, lancé comme sidecar Tauri | Évite d'exiger une installation Node.js chez l'utilisateur |
| Données | SQLite + Prisma ORM 7 + adaptateur `better-sqlite3` | Base fichier locale, typage et migrations sans service externe |
| Lecture | libmpv pilotée par Rust | Moteur natif obligatoire ; la WebView ne lit pas la vidéo |
| Fichiers locaux | `node:fs` + Chokidar | Scan initial, détection des changements et rescan de contrôle |
| Sources SMB | Accès via GVfs/SMB en espace utilisateur | Évite les montages administrateur ; accès à valider sur Linux |
| Tags audio | `music-metadata` | Lecture des tags artiste, album, piste et durée |
| Métadonnées vidéo | TMDB | Recherche et enrichissement des films et séries |
| Métadonnées musique | MusicBrainz + Cover Art Archive | Reconnaissance et pochettes d'albums |
| API de contrôle | REST + WebSocket | Commandes de la télécommande et état de lecture temps réel |
| Appairage | Code à usage limité + JWT révocable | Autorisation des téléphones sans comptes ni fournisseur OAuth |
| Secrets | Trousseau Secret Service / libsecret via Rust | Identifiants SMB et secrets non stockés en clair |
| Extensions | Processus Node séparés + IPC JSON | Cycle de vie séparé et permissions médiées par l'hôte |
| Thèmes | JSON validé, appliqué en variables CSS | Format indépendant des composants React |
| Développement | Docker Compose pour frontend et backend | Environnement reproductible ; aucune base PostgreSQL en conteneur |
| Vérifications | Vitest, oxlint, Prettier, rustfmt, Clippy | Tests et qualité du TypeScript et du Rust |
| Packaging | Paquet Linux `.deb` par GitHub Actions | Livraison installable et reproductible |

Les versions précises des nouvelles dépendances seront verrouillées dans les fichiers npm et Cargo lorsque les composants correspondants seront intégrés. Les lockfiles présents restent ceux des dépendances du socle actuel.

## Architecture cible

```mermaid
flowchart LR
    Phone["Téléphone\nNavigateur"] -->|REST / WebSocket| API
    subgraph Desktop["Application Linux Tauri"]
        UI["Interface React"] -->|Commande pour obtenir l'URL puis HTTP loopback| API
        Rust --> MPV["libmpv"]
        Rust -->|Lance et arrête le sidecar| API["NestJS\nAPI et médiathèque"]
    end
    API --> SQLite[("SQLite local")]
    API --> FS["Dossiers locaux / SMB"]
    API --> Ext["Extensions\nprocessus séparés"]
    API --> Metadata["TMDB / MusicBrainz"]
```

Le navigateur du téléphone contacte l'API sur le réseau local après appairage. L'API authentifie la session, puis lit ou modifie les données SQLite localement. Le backend ne remet jamais les identifiants de partage SMB à la télécommande.

## État du dépôt et prochaines validations

Le dépôt contient React/Vite, NestJS et un prototype Tauri plein écran qui démarre le backend en sidecar Node SEA et attend son contrôle de santé. Le code d'authentification hérité du dashboard, PostgreSQL et son ancien schéma ont été retirés. libmpv et Prisma/SQLite restent des choix retenus, mais ne sont pas encore intégrés au code. La compilation et le lancement graphique Tauri doivent être validés sur un Linux équipé de GTK/WebKitGTK.

Les prototypes à réaliser sont :

1. Vérifier la fenêtre Tauri plein écran sous X11 et Wayland, puis valider la surface de rendu libmpv.
2. Créer le schéma SQLite de la médiathèque et initialiser les migrations Prisma au démarrage.
3. Vérifier la lecture des médias sur dossiers locaux et partages SMB sans droits administrateur.
4. Construire le paquet `.deb` en CI avec le sidecar Node.js et les bibliothèques système requises.

## Références

- [ADR 001 — Application desktop](Adr/001-application-desktop.md)
- [ADR 002 — Moteur de lecture](Adr/002-moteur-de-lecture.md)
- [ADR 003 — Base de données](Adr/003-base-de-donnees.md)
- [ADR 010 — Packaging et CI/CD](Adr/010-packaging-et-ci-cd.md)
