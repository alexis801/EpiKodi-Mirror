# Choix technologiques — Media center

*Document du premier suivi. « EpiKodi » est le nom du sujet ; le nom du produit reste à choisir.*

## 1. Objectif

Ce document présente la stack retenue pour développer le media center et justifie chaque choix, comme l'exige le cahier des charges. Le produit doit :

- fonctionner comme une application de bureau Linux en plein écran ;
- lire les médias avec une vraie bibliothèque native, jamais avec le lecteur intégré d'un navigateur ;
- gérer une médiathèque locale et réseau (SMB), enrichie par des API publiques et consultable hors connexion ;
- être pilotable depuis le navigateur d'un téléphone, après appairage ;
- accueillir des extensions isolées dans des processus séparés ;
- être distribué sous forme de paquet Linux produit automatiquement par la CI.

Les décisions importantes sont détaillées dans les [ADR](Adr/README.md).

## 2. Stack technologique

| Domaine | Technologie | Justification |
|---|---|---|
| Desktop | Tauri 2 | Application de bureau Linux légère qui affiche l'interface web et fournit une couche native en Rust ([ADR-001](Adr/001-application-desktop.md)). |
| Frontend | React + TypeScript + Vite | Interface de salon et télécommande en composants réutilisables ; base déjà maîtrisée par l'équipe. |
| Backend | NestJS + TypeScript | Framework modulaire pour la médiathèque, l'API de contrôle et l'hôte d'extensions ; même langage que le frontend. |
| Runtime backend | Node.js embarqué en sidecar | Le backend est livré avec sa propre version de Node.js, lancée et arrêtée par Tauri : aucune dépendance à la version de Node du système. |
| Base de données | SQLite | Base embarquée dans un fichier local : aucun service à installer ni à démarrer chez l'utilisateur ([ADR-003](Adr/003-base-de-donnees.md)). |
| ORM | Prisma 7 (stable) | Accès typé depuis TypeScript et migrations versionnées. Version stable plutôt qu'une release candidate. |
| Adaptateur SQLite | `@prisma/adapter-better-sqlite3` | Adaptateur de pilote requis par Prisma 7 pour SQLite. |
| Lecture multimédia | libmpv | Bibliothèque native de lecture : formats courants, pistes audio, sous-titres, contrôle programmatique ([ADR-002](Adr/002-moteur-de-lecture.md)). |
| Intégration native | Rust | Couche native de Tauri : pilotage de libmpv, cycle de vie du sidecar, accès au trousseau système. |
| Communication locale | Socket Unix + JSON | Canal entre le backend NestJS et la couche Rust (commandes du lecteur, événements, secrets). Local uniquement, non exposé au réseau. |
| Communication frontend/native | Tauri Commands | Appels typés du frontend React vers la couche Rust. |
| API distante | REST | Commandes ponctuelles de la télécommande : appairage, navigation, lecture, médiathèque ([ADR-004](Adr/004-api-telecommande.md)). |
| Temps réel | WebSocket (`ws`) | Diffusion de l'état du lecteur et de la progression. `ws` via l'adaptateur NestJS, sans la surcouche Socket.IO. |
| Scan local | Node.js `fs` + Chokidar | Parcours des dossiers et détection des ajouts, modifications et suppressions ([ADR-005](Adr/005-analyse-mediatheque.md)). |
| Scan réseau | SMB/CIFS + rescan périodique | Les partages réseau ne remontent pas d'événements fiables : ils sont rescannés périodiquement. |
| Tags audio | `music-metadata` | Lecture des tags (artiste, album, piste, durée, pochette embarquée) en TypeScript. |
| Métadonnées vidéo | TMDB | Films et séries : titre, résumé, affiche, fond, casting, genres, durée ([ADR-006](Adr/006-metadonnees.md)). |
| Métadonnées musicales | MusicBrainz | Identification des artistes et des albums. |
| Pochettes musicales | Cover Art Archive | Pochettes associées aux identifiants MusicBrainz (MusicBrainz ne fournit pas d'images). |
| Extensions | Node.js + processus séparés + IPC | Chaque extension tourne dans son propre processus et communique par messages JSON ([ADR-007](Adr/007-architecture-extensions.md)). |
| Thèmes | JSON + variables CSS | Thème décrit dans un fichier JSON documenté, converti en variables CSS, indépendant du code de l'interface ([ADR-009](Adr/009-format-du-theme.md)). |
| Authentification | Appairage + JWT | Un téléphone est autorisé par un code affiché à l'écran, puis reçoit un jeton JWT révocable ([ADR-004](Adr/004-api-telecommande.md)). |
| Stockage des secrets | libsecret / Secret Service | Identifiants SMB et clé de signature JWT stockés dans le trousseau du système, jamais en clair ([ADR-008](Adr/008-stockage-des-secrets.md)). |
| Lint | oxlint | Analyse statique rapide du code TypeScript (backend, frontend, télécommande, extensions). |
| Formatage TypeScript | Prettier | Formatage homogène, vérifié en CI. |
| Formatage Rust | rustfmt | Formatage standard du code Rust. |
| Analyse Rust | Clippy | Détection des erreurs et mauvaises pratiques Rust. |
| Tests unitaires | Vitest + Cargo Test | Vitest pour le TypeScript, `cargo test` pour la couche Rust. |
| Tests navigateur | Playwright | Parcours de la télécommande dans Chromium et WebKit (proche de Safari iOS). |
| Tests desktop | WebdriverIO + Tauri | Tests de bout en bout de l'application via `tauri-driver` (Playwright ne pilote pas la WebView Tauri sous Linux). |
| CI/CD | GitHub Actions | Vérifications sur chaque pull request et paquet Linux à chaque merge sur la branche principale ([ADR-010](Adr/010-packaging-et-ci-cd.md)). |
| Packaging | `.deb`, éventuellement AppImage | `.deb` généré par le bundler Tauri ; AppImage envisagé ensuite. |
| Développement | Docker Compose + Samba | Serveur Samba de démonstration pour simuler un partage réseau. L'application elle-même ne dépend pas de Docker. |

## 3. Architecture générale

```mermaid
flowchart LR
    subgraph Desktop["Application desktop (Tauri 2)"]
        UI["Interface de salon<br/>React"]
        RS["Couche native Rust"]
        MPV["libmpv"]
        UI -- Tauri Commands --> RS
        RS --> MPV
    end

    subgraph Sidecar["Backend (Node.js embarqué)"]
        API["NestJS<br/>REST + WebSocket"]
        LIB["Médiathèque<br/>scan, reconnaissance, enrichissement"]
        EXT["Hôte d'extensions"]
        DB[("SQLite<br/>Prisma 7")]
        API --- LIB
        API --- EXT
        LIB --- DB
    end

    RS -- "lance / arrête" --> API
    API <-- "Socket Unix + JSON" --> RS
    UI -- "REST / WebSocket (localhost)" --> API
    EXT <-- "IPC JSON" --> P1["Extension A<br/>(processus)"]
    EXT <-- "IPC JSON" --> P2["Extension B<br/>(processus)"]
    PHONE["Téléphone<br/>télécommande web"] -- "REST / WebSocket (réseau local)" --> API
    LIB -- HTTPS --> APIS["TMDB · MusicBrainz<br/>Cover Art Archive"]
    LIB -- SMB --> NAS["NAS / partage réseau"]
```

- **Tauri / Rust** ouvre la fenêtre plein écran, lance le backend en sidecar, pilote libmpv et accède au trousseau système.
- **NestJS** gère la médiathèque, la base SQLite, l'API de contrôle, l'appairage et les extensions. Il transmet les commandes de lecture à la couche Rust par le socket Unix et reçoit en retour les événements du lecteur.
- **L'interface de salon** lit les données de la médiathèque via le backend local et appelle la couche native via les Tauri Commands.
- **La télécommande** est une page web servie par NestJS. Elle passe par le même backend que l'interface de salon, après appairage.

## 4. Points à valider par prototype

Ces choix sont retenus, mais leur mise en œuvre doit être prouvée par un prototype avant le Suivi 2 :

- **Affichage de la vidéo** : libmpv dessine-t-il dans la fenêtre Tauri (API de rendu) ou dans une fenêtre dédiée au-dessus de l'interface ? Tester sous X11 et Wayland ([ADR-002](Adr/002-moteur-de-lecture.md)).
- **Accès SMB sans droits root** : `mount.cifs` exige les droits administrateur. L'accès doit passer par un mécanisme en espace utilisateur ([ADR-005](Adr/005-analyse-mediatheque.md)).
- **Sidecar Node.js** : embarquer Node.js, le build NestJS et le module natif `better-sqlite3` compilé pour la même version de Node ([ADR-010](Adr/010-packaging-et-ci-cd.md)).
- **Migrations au démarrage** : appliquer les migrations Prisma sur la base de l'utilisateur lors d'une mise à jour ([ADR-003](Adr/003-base-de-donnees.md)).
- **Isolation réseau des extensions** : vérifier ce que le modèle de permissions de la version de Node.js embarquée permet de restreindre ([ADR-007](Adr/007-architecture-extensions.md)).

## 5. Écarts avec le code repris du dashboard

Le dépôt part du code d'un ancien projet de dashboard. Les écarts suivants doivent être corrigés pour suivre cette stack :

- PostgreSQL (Docker + `init.sql`) et Prisma 8 RC → SQLite + Prisma 7 stable, avec les migrations Prisma comme unique source du schéma.
- Connexion OAuth2 (Google, GitHub, Microsoft) et comptes utilisateurs → appairage des téléphones + JWT. Un secret OAuth ne peut pas être livré dans un paquet distribué, et le produit doit fonctionner sans internet.
- `eslint.config.js` sans ESLint installé → supprimé : le linter est oxlint.
- `docker-compose.yml` → ne garder que le serveur Samba de démonstration.

## 6. Référence au cahier des charges

Le cahier des charges laisse la stack libre mais demande qu'elle soit justifiée dans la documentation technique. Pour le premier suivi, il attend : stack et moteur de lecture choisis, premiers ADR rédigés, dépôt, tableau GitHub Projects et CI en place.

La langue de la documentation est au choix mais doit rester la même dans tout le projet : la documentation est rédigée en français.
