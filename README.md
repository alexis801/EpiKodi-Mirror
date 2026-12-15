# Vidora

[![CI](https://github.com/alexis801/EpiKodi-Mirror/actions/workflows/ci.yaml/badge.svg?branch=dev)](https://github.com/alexis801/EpiKodi-Mirror/actions/workflows/ci.yaml)

Vidora est un centre multimédia Linux conçu pour parcourir et lire une médiathèque locale ou réseau depuis une interface de salon. Le sujet pédagogique appelle le projet « EpiKodi » ; ce nom n'est pas le nom du produit.

**État actuel :** prototype en cours. Le dépôt contient l'interface React/Vite, le serveur NestJS et le client Tauri avec son processus auxiliaire Node SEA. Le lecteur libmpv, le scan de médiathèque et la base métier SQLite restent à implémenter.

## Captures

![Écran d'accueil de Vidora](docs/user/images/accueil.png)

## Pile technique retenue

| Partie | Choix | Rôle |
|---|---|---|
| Application Linux | Tauri 2 + Rust | Fenêtre de salon, intégration système et pont natif vers libmpv |
| Interface | React + TypeScript + Vite | Interface de salon et future télécommande web |
| Serveur local | NestJS + TypeScript, lancé comme processus auxiliaire Node SEA | Scan, métadonnées, API locale et extensions |
| Base de données | SQLite + Prisma ORM 7 | Catalogue et état de lecture stockés sur la machine |
| Lecture | libmpv | Lecture native des médias, jamais celle de la WebView |
| Sources locales | API filesystem Node.js | Parcours des dossiers locaux |
| Sources SMB | Accès utilisateur via GVfs/SMB | Accès réseau sans montage administrateur |
| Métadonnées vidéo | TMDB | Informations et visuels des films et séries |
| Métadonnées musicales | MusicBrainz + Cover Art Archive | Informations et pochettes musicales |
| Développement | Docker Compose pour les services de développement | Environnement reproductible, sans base PostgreSQL |
| Qualité et livraison | Vitest, oxlint, Prettier, GitHub Actions | Tests, analyse, compilation et paquet Linux |

### Pourquoi SQLite plutôt que PostgreSQL ?

Vidora est une application installée sur une machine de salon, avec une médiathèque et un utilisateur local. Elle doit démarrer sans serveur à installer, rester utilisable hors connexion et conserver ses données sur cette machine. SQLite répond à ces besoins dans un fichier local, sans service réseau ni mot de passe de base à gérer. Prisma apporte un modèle de données typé et des migrations versionnées.

PostgreSQL serait préférable si le produit devenait un serveur centralisé partagé par plusieurs utilisateurs ou appareils, avec des écritures concurrentes à grande échelle. Ce n'est pas le modèle demandé par le sujet. Le téléphone communique avec l'API du centre multimédia ; il n'accède jamais directement à la base.

La base et ses sauvegardes iront dans le répertoire de données de l'utilisateur. Les médias originaux ne sont ni copiés ni stockés dans SQLite. Les métadonnées et positions de lecture y seront indexées ; les images seront conservées dans le cache local.

## Prérequis

- Linux (testé sous Ubuntu 24.04)
- Git
- Node.js 24 et npm 11
- Rust stable pour l'application Tauri
- Les dépendances système Linux [requises par Tauri](https://v2.tauri.app/start/prerequisites/#linux)
- Optionnel : Docker Engine et Docker Compose v2, pour lancer les services en conteneurs
- Pour l'application desktop : Rust stable et les dépendances système [requises par Tauri sous Linux](https://v2.tauri.app/start/prerequisites/#linux)

## Installation

```bash
git clone <url-du-dépôt> vidora
cd vidora

cd backend
npm ci
cp .env.example .env   # optionnel : le port par défaut est 8080
cd ..

cd frontend
npm ci
cd ..
```

## Lancement

backend, dans un premier terminal :

```bash
cd backend
npm run start:dev
```

Interface, dans un second terminal :

```bash
cd frontend
npm run dev
```

Le serveur écoute sur http://localhost:8080 et l'interface sur http://localhost:5174.

Pour lancer les deux services avec Docker Compose :

```bash
docker compose up --build
```

Pour lancer l'application Tauri avec le backend embarqué :

```bash
cd backend && npm ci
cd ../frontend && npm ci
npm run tauri:dev
```

Pour produire le paquet Linux `.deb`, toujours depuis `frontend/` :

```bash
npm run tauri:build
```

Docker Compose ne fournit pas de base de données : SQLite sera un fichier local géré par le backend. À ce stade, le dépôt ne fournit pas encore le parcours de scan et de lecture ni la médiathèque de démonstration.

## Tests et vérifications

Dans `backend/` :

```bash
npm run lint           # analyse statique (oxlint)
npm run format:check   # vérification du formatage (Prettier)
npm test               # tests unitaires (Vitest)
npm run build          # compilation
```

Dans `frontend/` :

```bash
npm run lint
npm run format:check
npm run build
```

Les mêmes vérifications sont lancées automatiquement par la CI GitHub Actions sur chaque pull request.

## Documentation

- [Index de la documentation](docs/README.md)
- [Guide utilisateur](docs/user/README.md)
- [Documentation technique](docs/technical/README.md)
- [Documentation des extensions](docs/extensions/README.md)
- [Journal des changements](CHANGELOG.md)
- [Contribution et stratégie de branches](CONTRIBUTING.md)

## Utilisation de l'IA

| Outil | Utilisation déclarée |
|---|---|
| Claude (Anthropic) | Création des modèles d'issue et de pull request ; rédaction du README et du guide de contribution.


## Licence

Voir [LICENSE](LICENSE).
