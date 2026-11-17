# Choix technologiques — Media center

*Document de préparation du premier suivi*

## 1. Objectif

Ce document présente les technologies retenues ou proposées pour développer le media center. Le cahier des charges laisse le choix de la stack, à condition de justifier les décisions dans la documentation technique. Le produit devra fonctionner sous Linux, lire les médias avec un moteur natif, gérer une médiathèque locale et réseau, et être pilotable depuis le navigateur d’un téléphone.

## 2. Stack technologique

| Domaine | Technologie | Justification |
|---|---|---|
| Backend | NestJS | Framework Node.js structuré en modules pour développer les API et les fonctionnalités du media center. |
| Backend | Node.js | Environnement d’exécution du backend NestJS et des extensions JavaScript/TypeScript. |
| Langage | TypeScript | Langage commun au backend et au frontend ; son système de types facilite la maintenance et détecte certaines erreurs. |
| Frontend | React | Construction des interfaces TV et télécommande avec des composants réutilisables. |
| Frontend | Vite | Développement et compilation du frontend React. |
| Application Linux | Tauri | Emballage de l’interface web dans une application de bureau Linux. |
| Partie native | Rust | Langage de la partie native de Tauri et passerelle possible avec le système et le lecteur. |
| Base de données | PostgreSQL | Stockage relationnel des sources, médias, métadonnées, favoris et progressions de lecture. |
| Accès aux données | Prisma ORM | Accès à PostgreSQL depuis TypeScript et gestion du schéma. Vérifier la version exacte dans les fichiers de dépendances. |
| Lecture | libmpv | Moteur natif de lecture audio/vidéo ; évite le lecteur intégré au navigateur. |
| API de contrôle | HTTP / REST | Envoi des commandes depuis le téléphone : navigation, lecture, pause, volume, recherche. |
| Temps réel | WebSocket | Transmission des changements d’état et de la progression de lecture. |
| Accès aux fichiers | Node.js fs | Parcours des dossiers locaux et lecture des informations des fichiers. |
| Surveillance | Chokidar | Détection des ajouts, modifications et suppressions pour le scan incrémental. |
| Sources réseau | SMB / CIFS | Accès aux dossiers partagés sur NAS, box et autres ordinateurs. |
| Métadonnées films/séries | TMDB API | Récupération des titres, résumés, affiches, genres et casting. |
| Métadonnées musicales | MusicBrainz API | Identification et récupération des informations sur les artistes et albums. |
| Requêtes externes | Fetch (ou Axios) | Requêtes HTTP vers les API externes ; Fetch évite une dépendance si ses fonctions suffisent. |
| Extensions | Processus séparés + IPC | Exécution isolée des extensions et communication avec le media center. |
| Manifeste d’extension | JSON | Déclaration du nom, de la version, de l’auteur, du type et des permissions. |
| Tests | Vitest | Tests unitaires et certains tests d’intégration TypeScript. |
| Tests interface | Playwright | Automatisation de parcours utilisateur dans l’interface. |
| Qualité | ESLint + Prettier | Détection de problèmes de code et formatage homogène. |
| CI/CD | GitHub Actions | Vérifications sur Pull Request et génération automatique d’un paquet Linux. |
| Développement | Docker Compose | Lancement des services de développement/démonstration, par exemple PostgreSQL et Samba. |
| Distribution | AppImage ou .deb | Formats d’installation du media center sous Linux. |

## 3. Organisation générale envisagée

L’application Linux affichera l’interface React via Tauri. Le backend NestJS tournera localement sur la machine et exposera les API nécessaires à l’interface TV et à la télécommande du téléphone. Il accédera à PostgreSQL via Prisma, analysera les sources locales et SMB, puis enrichira les médias avec les API externes. La lecture sera assurée par libmpv.

Le téléphone ouvrira une page web servie par le media center. HTTP/REST sera utilisé pour les commandes et WebSocket pour les mises à jour en temps réel. L’accès sera protégé par le mécanisme d’appairage prévu dans le cahier des charges.

## 4. Points à confirmer avant de figer les choix

- Valider l’intégration de libmpv avec Tauri/Rust et choisir comment le backend lui transmettra les commandes.
- Confirmer que PostgreSQL convient au déploiement local. Il faudra prévoir son installation et son démarrage ; SQLite serait une alternative plus légère, mais changerait le choix actuel.
- Vérifier la version exacte de Prisma dans `package.json` et `package-lock.json`. Ne pas écrire « Prisma ORM V8 » si cela ne correspond pas à la version réellement installée.
- Décider si NestJS sera lancé comme processus local séparé ou intégré autrement au paquet Linux.
- Définir comment les partages SMB seront montés ou accessibles sous Linux.
- Définir les permissions et les limites de sécurité des extensions.

## 5. ADR à rédiger

Les ADR (Architecture Decision Records) permettent de documenter les décisions techniques importantes du projet, les alternatives envisagées et les raisons des choix retenus.
- ADR-001 — Application desktop : pourquoi choisir Tauri plutôt qu’Electron ou une application native complète ?
- ADR-002 — Moteur de lecture : pourquoi choisir libmpv plutôt que VLC ou GStreamer, et comment l’intégrer à l’application ?
- ADR-003 — Base de données : pourquoi choisir PostgreSQL avec Prisma pour stocker les données de la médiathèque localement ?
- ADR-004 — Communication distante : pourquoi combiner HTTP/REST pour les commandes et WebSocket pour les mises à jour en temps réel ?
- ADR-005 — Analyse de la médiathèque : pourquoi utiliser une analyse initiale et incrémentale, complétée par une surveillance des fichiers ?
- ADR-006 — Récupération des métadonnées : pourquoi utiliser TMDB pour les films et séries et MusicBrainz pour la musique, avec un système de cache local ?
- ADR-007 — Isolation des extensions : pourquoi exécuter les extensions dans des processus séparés et communiquer avec elles par IPC ?

## 6. Référence au cahier des charges

Le cahier des charges précise que la stack est libre mais doit être justifiée dans la documentation technique. Pour le premier suivi, il demande que la stack et le moteur de lecture soient choisis, que les premiers ADR soient rédigés, et que le dépôt, le tableau GitHub Projects et la CI soient en place. Il ne prescrit pas une technologie précise.

La langue de la documentation est au choix, mais elle doit rester identique dans l’ensemble du projet. Ce document est rédigé en français.
