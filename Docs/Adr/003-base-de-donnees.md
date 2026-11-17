# ADR 003 — Base de données et accès aux données

- **Statut :** Accepted
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

L'application doit conserver les sources, les fichiers, les médias reconnus (films, séries, saisons, épisodes, artistes, albums, morceaux), les métadonnées et images en cache, les favoris, l'état vu/non vu, les positions de reprise, les extensions installées et les téléphones appairés.

Le produit est une application de bureau installée chez l'utilisateur à partir d'un paquet Linux. La base doit fonctionner sans configuration ni service externe.

Le code repris du dashboard utilisait PostgreSQL (dans Docker) et une release candidate de Prisma 8.

## Options envisagées

1. **PostgreSQL** : base complète, mais c'est un service à installer, démarrer, configurer et mettre à jour chez l'utilisateur.
2. **SQLite** : base relationnelle embarquée dans un simple fichier, sans service.
3. **Fichiers JSON** : simples, mais inadaptés aux relations, aux recherches et aux écritures concurrentes.

## Décision

Utiliser **SQLite** avec **Prisma 7 (version stable)** et l'adaptateur **`@prisma/adapter-better-sqlite3`**.

- Le fichier de base est stocké dans le répertoire de données de l'utilisateur (`$XDG_DATA_HOME/<produit>/library.db`).
- Le schéma est défini uniquement par le schéma Prisma et ses migrations versionnées. Le fichier `init.sql` est supprimé.
- Au démarrage, le backend applique les migrations en attente avant d'ouvrir l'API.
- Les secrets ne sont jamais stockés dans la base (ADR-008) : la base ne contient qu'une référence vers le trousseau.

## Conséquences

### Positives
- Rien à installer ni à démarrer pour l'utilisateur.
- Sauvegarde simple : un seul fichier.
- Accès typé et migrations versionnées grâce à Prisma.
- Version stable de Prisma plutôt qu'une release candidate.

### Négatives et risques
- `better-sqlite3` est un module natif : il doit être compilé pour la version de Node.js embarquée (ADR-010).
- Un seul processus doit écrire dans la base : le backend NestJS. Les extensions n'y accèdent pas directement (ADR-007).
- Le code existant (Prisma 8 RC, `contract.prisma`, PostgreSQL) doit être migré.
- Le mécanisme d'application des migrations dans le paquet est à prototyper (CLI Prisma embarquée ou exécution des fichiers SQL de migration).

## Validation

- Le paquet installé crée la base au premier lancement et applique une nouvelle migration lors d'une mise à jour.
- Les tests utilisent une base SQLite temporaire et passent en CI.
