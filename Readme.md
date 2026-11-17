# EpiKodi - Vidora

> **EpiKodi** est un projet de centre multimédia destiné à Linux. Il vise à permettre à l'utilisateur de parcourir et de lire sa propre médiathèque depuis une interface adaptée à un écran de télévision.

**Statut :** en développement.

## Présentation

EpiKodi a pour objectif de centraliser l'accès aux contenus multimédias d'un utilisateur : films, séries et musique. L'application doit pouvoir analyser des dossiers locaux ou des partages réseau, identifier les médias, récupérer leurs informations et proposer une interface simple à utiliser à distance ou depuis un téléviseur.

Les fonctionnalités prévues comprennent notamment :

- l'analyse d'une médiathèque située sur le stockage local ou un partage réseau ;
- l'identification des films, séries, épisodes et morceaux de musique ;
- l'enrichissement des médias avec des métadonnées et des illustrations ;
- la navigation, la recherche et la gestion des favoris et des contenus vus ;
- la lecture multimédia avec reprise de lecture et gestion des sous-titres ;
- une télécommande accessible depuis un navigateur sur le réseau local ;
- un système d'extensions et de thèmes personnalisables.

Le projet est actuellement en développement : certaines fonctionnalités décrites ci-dessus peuvent ne pas être encore disponibles.

## Captures d'écran

Les captures seront ajoutées au fur et à mesure de l'avancement de l'interface.

<!-- Exemple :
![Écran d'accueil](docs/assets/home-screen.png)
-->

## Architecture et technologies

L'architecture cible sépare l'interface utilisateur, le backend et les fonctions natives nécessaires à la lecture multimédia.

| Partie | Technologie prévue |
|---|---|
| Application desktop | Tauri 2 |
| Interface | React, TypeScript et Vite |
| Backend | NestJS et TypeScript |
| Base de données locale | SQLite avec Prisma 7 |
| Lecture multimédia | libmpv |
| Intégration native | Rust |
| Télécommande | API REST et WebSocket |
| Analyse des fichiers | Node.js et Chokidar |
| Métadonnées vidéo | TMDB |
| Métadonnées musicales | MusicBrainz et Cover Art Archive |
| Environnement de développement | Docker Compose |
| CI/CD | GitHub Actions |

La stack peut évoluer pendant le développement. Les choix et leurs justifications sont détaillés dans [`docs/technologies.md`](docs/technologies.md) et dans les ADR du projet.

## Prérequis

Pour lancer l'environnement de développement avec Docker :

- Linux, macOS ou Windows avec un environnement Docker compatible ;
- [Docker Engine](https://docs.docker.com/engine/) ou Docker Desktop ;
- [Docker Compose v2](https://docs.docker.com/compose/) ;
- Git.

Vérifier les installations :

```bash
docker --version
docker compose version
git --version
```

Les dépendances propres à chaque service sont installées dans leurs conteneurs. Il n'est donc normalement pas nécessaire d'installer Node.js sur la machine hôte pour lancer l'environnement Docker.

## Installation

Cloner le dépôt puis entrer dans le répertoire du projet :

```bash
git clone <URL_DU_DEPOT>
cd <NOM_DU_DEPOT>
```

Si le projet fournit un fichier d'environnement, créer une copie du modèle :

```bash
cp .env.example .env
```

Renseigner les variables nécessaires dans `.env` avant de démarrer les services. Ne jamais commiter ce fichier ni y placer de secrets dans le dépôt.

Vérifier ensuite la configuration Docker Compose :

```bash
docker compose config
```

## Lancement

Construire les images et démarrer les services :

```bash
docker compose up --build
```

Pour lancer les services en arrière-plan :

```bash
docker compose up --build -d
```

Afficher les services actifs :

```bash
docker compose ps
```

Consulter les journaux :

```bash
docker compose logs -f
```

Pour arrêter les services :

```bash
docker compose down
```

> **Attention :** `docker compose down -v` supprime également les volumes associés. À utiliser uniquement si tu souhaites réinitialiser les données persistées de l'environnement de développement.

Les adresses locales et les ports exposés dépendent de la configuration définie dans `docker-compose.yml`.

## Tests et qualité

Les tests sont exécutés dans les conteneurs des services concernés. Les scripts disponibles sont définis dans les fichiers `package.json` du backend et du frontend.

Pour consulter les scripts déclarés :

```bash
cd backend && npm run
cd ../frontend && npm run
```

Exemples de commandes, si les scripts correspondants sont définis :

```bash
# Backend
cd backend
npm run lint
npm run test
npm run test:e2e

# Frontend
cd frontend
npm run lint
npm run test
npm run build
```

La CI GitHub Actions a vocation à exécuter automatiquement les vérifications nécessaires lors des pull requests et des mises à jour de la branche principale. Les commandes exactes seront alignées sur les scripts réellement configurés dans le dépôt.

## Utilisation de l'intelligence artificielle

Des outils d'intelligence artificielle générative sont utilisés comme assistants pendant le développement du projet. Leur utilisation est déclarée ci-dessous, conformément aux consignes du projet.

| Outil| Utilisation|
|------|------------|
| ChatGPT (OpenAI)   | Aide à la réflexion technique, comparaison et explication de choix technologiques, préparation et relecture de la documentation (README, ADR, guides de contribution et documents du dépôt), ainsi qu'aide à la structuration de certaines tâches de développement. |
| Claude (Anthropic) | Creation d'issues et du github project|

L'IA est utilisée comme un outil d'assistance et non comme un substitut à la compréhension ou à la validation du travail. Les propositions générées sont relues, adaptées et vérifiées avant intégration. Les décisions techniques et le contenu livré restent sous la responsabilité de l'équipe.

Chaque membre de l'équipe doit être capable d'expliquer le code et les choix présentés lors de la soutenance. Le code et les contenus assistés ou générés par IA sont soumis aux mêmes exigences que le reste du projet : revue, tests, qualité, sécurité et respect des licences. Aucun contenu généré ou récupéré ne doit imiter une marque existante ni enfreindre les droits de tiers.

> Cette déclaration doit être tenue à jour si d'autres outils d'IA sont utilisés, notamment pour générer ou modifier du code, des tests, des visuels ou d'autres contenus.

## Documentation

La documentation détaillée du projet est centralisée dans le répertoire [`docs/`](docs/) :

- [Choix technologiques](docs/technologies.md) — technologies retenues et justification ;
- [Architecture et décisions](docs/adr/README.md) — index des Architecture Decision Records (ADR), qui documentent les décisions techniques importantes.

Les guides d'utilisation, de télécommande, de création d'extensions et de packaging seront complétés au fur et à mesure de l'implémentation des fonctionnalités correspondantes.

## Contribution

Avant de contribuer :

1. créer une branche dédiée à la modification ;
2. utiliser des commits explicites et cohérents ;
3. lancer les vérifications pertinentes avant d'ouvrir une pull request ;
4. lier la pull request à l'issue correspondante et décrire les changements apportés.

Les règles détaillées seront précisées dans [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Licence

La licence du projet sera précisée dans le fichier [`LICENSE`](LICENSE).
