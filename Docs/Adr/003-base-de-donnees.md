# ADR 003 — Base de données et accès aux données

- **Statut :** Proposed (à valider)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

L'application doit conserver les chemins des fichiers, les informations des médias, les métadonnées récupérées, les favoris, l'état vu/non vu et les positions de reprise de lecture.

Le dépôt contient déjà une configuration Prisma et le choix de PostgreSQL a été indiqué dans la stack envisagée.

## Options envisagées

1. **PostgreSQL** : base relationnelle complète, adaptée aux données structurées et aux requêtes relationnelles.
2. **SQLite** : base relationnelle embarquée, stockée dans un fichier local.
3. **Fichiers JSON** : stockage simple, mais peu adapté aux relations et aux mises à jour concurrentes.

## Décision proposée

Conserver **PostgreSQL avec Prisma** comme proposition de départ, sous réserve de vérifier que son déploiement local est adapté à un media center desktop.

Prisma sert d'ORM (*Object-Relational Mapper*) : il permet de manipuler les tables avec des modèles TypeScript et de gérer les migrations de schéma.

## Conséquences

### Positives
- Modèle relationnel adapté aux médias, épisodes, sources, utilisateurs locaux et historiques de lecture.
- Contraintes et transactions disponibles.
- Prisma fournit un accès typé et des migrations.

### Négatives et risques
- PostgreSQL ajoute un service à installer, démarrer, configurer et sauvegarder.
- L'application doit gérer les mises à jour du schéma.
- La version exacte de Prisma doit être confirmée à partir des dépendances réellement installées.

## Validation nécessaire

Comparer le coût de déploiement de PostgreSQL avec SQLite dans un prototype installable. Valider PostgreSQL si le fonctionnement autonome sur une machine Linux reste simple pour l'utilisateur final.
