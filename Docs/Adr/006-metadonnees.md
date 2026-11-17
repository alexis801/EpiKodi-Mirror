# ADR 006 — Récupération des métadonnées des médias

- **Statut :** Proposed (à valider)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Les fichiers trouvés dans la médiathèque doivent être présentés avec des informations lisibles : titre, année, résumé, affiche, saisons, épisodes, artistes, albums et pochettes.

Les noms de fichiers et les tags ne contiennent pas toujours toutes ces informations. L'application doit pouvoir interroger des services externes et conserver les résultats pour une utilisation hors ligne.

## Options envisagées

1. **Métadonnées locales uniquement** : nom de fichier et tags embarqués.
2. **Services externes** : interrogation d'API spécialisées.
3. **Approche combinée** : extraction locale, enrichissement externe et correction manuelle.

## Décision proposée

Adopter l'approche combinée :
- analyser le nom du fichier et les tags locaux ;
- utiliser **TMDB** comme source candidate pour les films et séries ;
- utiliser **MusicBrainz** comme source candidate pour les artistes et albums ;
- conserver les résultats en base pour permettre la consultation hors ligne ;
- permettre à l'utilisateur de corriger manuellement les correspondances.

## Conséquences

### Positives
- Les informations sont plus complètes que celles extraites du seul nom de fichier.
- Les données mises en cache restent disponibles sans connexion.
- La correction manuelle permet de traiter les correspondances incorrectes.

### Négatives et risques
- Les API externes peuvent imposer des quotas, des conditions d'utilisation ou des changements.
- La correspondance automatique peut sélectionner le mauvais média.
- Les images et métadonnées doivent respecter les conditions de licence des fournisseurs.

## Validation nécessaire

Tester une recherche de film, une série avec plusieurs épisodes et un album musical. Documenter les clés API nécessaires, les quotas et les conditions d'utilisation applicables.
