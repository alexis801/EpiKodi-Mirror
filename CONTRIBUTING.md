# Contribuer à Vidora

Ce guide décrit le déroulement et les conventions de contribution au dépôt.

## Avant de commencer

- Consultez le [README](README.md) pour le démarrage du socle.
- Consultez les [choix techniques](docs/technical/choix-techniques.md) et les [décisions d'architecture](docs/technical/adr/README.md) avant de modifier l'architecture.
- Les décisions importantes doivent être consignées dans un nouvel ADR. Ne réécrivez pas un ADR accepté pour effacer une décision antérieure ; créez-en un nouveau qui le remplace.
- N'ajoutez pas de secret, de média non libre ou de dépendance sans expliquer sa nécessité.

## Stratégie de branches

```
main  ←  dev  ←  feat/libraryScan, fix/pairingTimeout, docs/…, ci/…, chore/…
```

| Branche | Rôle | Règles |
|---|---|---|
| `main` | Version stable, présentée aux suivis | Protégée. Ne reçoit que des merges de `dev` par pull request. Chaque merge est tagué. |
| `dev` | Intégration des développements terminés | Reçoit les branches de travail par pull request relue, avec la CI au vert. |
| `type/nomCourt` | Une branche par issue | Créée depuis `dev`, supprimée après le merge. |

Les branches de travail sont nommées `type/nomCourt`, en camelCase, avec le même type que les commits : `feat/libraryScan`, `fix/pairingTimeout`, `docs/readmeContributing`, `ci/debPackage`, `chore/githubTemplates`.

Le développement se fait sur le dépôt de travail de l'équipe, où tourne la CI. Une synchronisation automatique publie les branches et les tags sur le dépôt de rendu.

### Versions

Les versions suivent le [versionnement sémantique](https://semver.org/lang/fr/) : `vMAJEUR.MINEUR.CORRECTIF`. Un tag est posé sur `main` à chaque étape clé (suivi, soutenance), et le [CHANGELOG](CHANGELOG.md) est mis à jour en même temps.

## Déroulement

1. Prenez ou créez une issue décrivant le besoin, avec un responsable, un label et un milestone.
2. Créez une branche dédiée depuis `dev`, par exemple `feat/libraryScan` ou `fix/pairingTimeout`.
3. Faites des changements ciblés et gardez les documents concernés à jour.
4. Lancez les vérifications (voir plus bas) avant de pousser.
5. Ouvrez une pull request vers `dev`, liée à l'issue (`Closes #n`), en suivant le modèle proposé.
6. L'autre membre du binôme relit la pull request. Elle est mergée seulement après son approbation et avec la CI au vert.

## Conventions

- Langue de la documentation du projet : français.
- TypeScript : respecter le style existant, oxlint et Prettier.
- Rust : respecter `rustfmt` et Clippy lorsqu'il sera introduit.
- Commits : utiliser des sujets courts en Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- Ne pas commiter les fichiers `.env`, les bases locales, les médias, les dépendances installées ou les artefacts compilés.

## Vérifications

Dans `Backend/` et dans `Frontend/` :

```bash
npm run lint           # oxlint
npm run format:check   # Prettier (npm run format pour corriger)
npm test               # Vitest (Backend uniquement pour l'instant)
npm run build
```

La CI GitHub Actions lance ces mêmes vérifications sur chaque pull request. Une pull request dont la CI échoue n'est pas mergée.

Les tests fonctionnels de la médiathèque et du lecteur seront ajoutés avec leurs fonctionnalités ; ne présentez pas un test non implémenté comme une vérification passée.

## Signaler un problème

Ouvrez une issue avec le modèle « Bug » ou « Fonctionnalité ». Pour un bug, indiquez les étapes de reproduction, le résultat attendu, le résultat observé et les informations utiles sur le système. Ne publiez pas de secrets, de données personnelles ou de détails exploitables sur une faille.
