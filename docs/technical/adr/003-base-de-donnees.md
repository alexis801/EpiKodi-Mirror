# ADR 003 — Base de données et accès aux données

- **Statut :** Acceptée
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Vidora est une application de salon installée sur une machine Linux. Elle doit conserver les sources, les médias reconnus (films, séries, saisons, épisodes, artistes, albums, morceaux), les métadonnées, les favoris, l'état vu/non vu, les positions de reprise, les extensions installées et les téléphones appairés. Elle doit pouvoir fonctionner sans connexion internet et sans service à installer chez l'utilisateur.

Le dépôt contenait une base PostgreSQL, son conteneur Docker et un schéma de comptes, rôles, modules d’accueil et connexions OAuth hérités d'un tableau de bord. Ces éléments ne correspondent pas au modèle d'un centre multimédia local et ont été retirés.

## Options envisagées

1. **PostgreSQL** : robuste pour un serveur partagé, plusieurs utilisateurs, plusieurs clients et des écritures concurrentes ; nécessite un service et sa configuration.
2. **SQLite** : base relationnelle embarquée dans un fichier local, sans service réseau.
3. **Fichiers JSON** : simples à lire, mais peu adaptés aux relations, recherches, index et mises à jour concurrentes.

## Décision

Utiliser **SQLite avec Prisma ORM 7**, via l'adaptateur `@prisma/adapter-better-sqlite3`.

- Le serveur NestJS est l'unique processus qui écrit dans la base. L'interface et la télécommande passent par l'API ; les extensions n'accèdent jamais directement à SQLite.
- Le fichier se trouve dans le répertoire de données de l'utilisateur (`$XDG_DATA_HOME/Vidora/library.db`, ou le répertoire de données Linux par défaut si la variable n'est pas définie).
- Prisma et ses migrations versionnées sont la source du schéma. Les données de démonstration et le schéma métier seront ajoutés avec l'implémentation de la médiathèque.
- Les médias restent dans leurs dossiers d'origine. Les images récupérées sont dans le cache utilisateur, pas dans la base.
- Les secrets (identifiants SMB, signature JWT) ne sont pas stockés en base ; ils sont gérés par le trousseau système (ADR-008).
- Docker Compose ne démarre pas de serveur de base de données. Le fichier SQLite est créé et utilisé par l'application sur l'hôte.

PostgreSQL sera reconsidéré seulement si le périmètre devient un service central multi-utilisateur ou un catalogue partagé entre plusieurs centres multimédias.

## Conséquences

### Positives

- L'utilisateur n'installe ni ne maintient de serveur de base de données.
- La médiathèque locale reste consultable hors connexion.
- Le fichier est simple à sauvegarder ; les migrations font évoluer son schéma.
- Le client de télécommande n'a pas d'accès direct à la base.

### Négatives et risques

- SQLite convient à une instance locale, pas à un serveur avec de nombreux écrivains concurrents.
- `better-sqlite3` est un module natif à compiler pour la version et la plateforme du Node.js embarqué (ADR-010).
- L'emplacement du fichier doit respecter les répertoires XDG et les permissions utilisateur.
- Le démarrage et les migrations du paquet doivent être validés sur une installation Linux propre.

## Validation

- Une première ouverture crée la base et exécute les migrations.
- Après mise à jour, les migrations préservent les médias et les positions de lecture.
- Les tests utilisent une base SQLite temporaire et s'exécutent sans réseau.
- Le paquet démarre sans PostgreSQL, Node.js système ni accès internet.
