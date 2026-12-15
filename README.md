# Vidora

Vidora est un media center Linux conçu pour parcourir et lire une médiathèque locale ou réseau depuis une interface de salon. Le sujet pédagogique appelle le projet « EpiKodi » ; ce nom n'est pas le nom du produit.

**État actuel :** socle de développement en cours. Le dépôt contient la base React/Vite et NestJS. Le client Tauri, le lecteur libmpv, le scan de médiathèque et la base métier SQLite restent à implémenter.

## Stack retenue

| Partie | Choix | Rôle |
|---|---|---|
| Application Linux | Tauri 2 + Rust | Fenêtre de salon, intégration système et pont natif vers libmpv |
| Interface | React + TypeScript + Vite | Interface de salon et future télécommande web |
| Services locaux | NestJS + TypeScript, lancé comme sidecar Node.js | Scan, métadonnées, API locale et extensions |
| Base de données | SQLite + Prisma ORM 7 | Catalogue et état de lecture stockés sur la machine |
| Lecture | libmpv | Lecture native des médias, jamais celle de la WebView |
| Sources locales | API filesystem Node.js | Parcours des dossiers locaux |
| Sources SMB | Accès utilisateur via GVfs/SMB | Accès réseau sans montage administrateur |
| Métadonnées vidéo | TMDB | Informations et visuels des films et séries |
| Métadonnées musicales | MusicBrainz + Cover Art Archive | Informations et pochettes musicales |
| Développement | Docker Compose pour les services de développement | Environnement reproductible, sans base PostgreSQL |
| Qualité et livraison | Vitest, oxlint, Prettier, GitHub Actions | Tests, lint, build et paquet Linux |

### Pourquoi SQLite plutôt que PostgreSQL ?

Vidora est une application installée sur une machine de salon, avec une médiathèque et un utilisateur local. Elle doit démarrer sans serveur à installer, rester utilisable hors connexion et conserver ses données sur cette machine. SQLite répond à ces besoins dans un fichier local, sans service réseau ni mot de passe de base à gérer. Prisma apporte un modèle de données typé et des migrations versionnées.

PostgreSQL serait préférable si le produit devenait un serveur centralisé partagé par plusieurs utilisateurs ou appareils, avec des écritures concurrentes à grande échelle. Ce n'est pas le modèle demandé par le sujet. Le téléphone communique avec l'API du media center ; il n'accède jamais directement à la base.

La base et ses sauvegardes iront dans le répertoire de données de l'utilisateur. Les médias originaux ne sont ni copiés ni stockés dans SQLite. Les métadonnées et positions de lecture y seront indexées ; les images seront conservées dans le cache local.

## Démarrage du socle actuel

Prérequis : Git, Node.js 24 et npm. Pour les conteneurs de développement, Docker Engine et Docker Compose v2.

```bash
cd Backend
npm ci
npm run start:dev
```

Dans un second terminal :

```bash
cd Frontend
npm ci
npm run dev
```

Le backend écoute sur le port 8080 et Vite sur le port 5174. Pour lancer les deux services avec Docker Compose :

```bash
docker compose up --build
```

Docker Compose ne fournit pas de base de données : SQLite sera un fichier local géré par le backend. À ce stade, le dépôt ne fournit pas encore le parcours de scan et de lecture ni la médiathèque de démonstration.

## Documentation

- [Choix de stack et architecture](Docs/Choix-Techniques.md)
- [Changelog](CHANGELOG.md)
- [Index des décisions d'architecture](Docs/Adr/README.md)
- [Contribution](CONTRIBUTING.md)

## Utilisation de l'IA

| Outil | Utilisation déclarée |
|---|---|
| ChatGPT (OpenAI) | Réflexion technique, explication et relecture de documentation, aide à la structuration de tâches et au développement. |
| Claude (Anthropic) | Création d'issues et du tableau GitHub Projects. |

Les membres de l'équipe restent responsables de chaque livrable et doivent pouvoir expliquer le code présenté. Cette déclaration est à actualiser si d'autres outils ou usages sont ajoutés.

## Licence

Voir [LICENSE](LICENSE).
