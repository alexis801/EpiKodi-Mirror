# Contribuer à Vidora

Ce guide décrit le déroulement et les conventions de contribution au dépôt.

## Avant de commencer

- Consultez le [README](README.md) pour le démarrage du socle.
- Consultez les [choix technologiques](Docs/TechnicalChoices.md) et les [ADR](Docs/Adr/README.md) avant de modifier l'architecture.
- Les décisions importantes doivent être consignées dans un nouvel ADR. Ne réécrivez pas un ADR accepté pour effacer une décision antérieure ; créez-en un nouveau qui le remplace.
- N'ajoutez pas de secret, de média non libre ou de dépendance sans expliquer sa nécessité.

## Déroulement

1. Prenez ou créez une issue décrivant le besoin.
2. Créez une branche dédiée, par exemple `feat/library-scan` ou `fix/pairing-timeout`.
3. Faites des changements ciblés et gardez les documents concernés à jour.
4. Lancez les vérifications disponibles définies dans le `package.json` du service modifié.
5. Ouvrez une pull request liée à l'issue et décrivez le comportement modifié, les vérifications lancées et les limites connues.

## Conventions

- Langue de la documentation du projet : français.
- TypeScript : respecter le style existant, oxlint et Prettier.
- Rust : respecter `rustfmt` et Clippy lorsqu'il sera introduit.
- Commits : utiliser des sujets courts en Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- Ne pas commiter les fichiers `.env`, les bases locales, les médias, les dépendances installées ou les artefacts compilés.

## Vérifications actuelles

Les commandes configurées sont visibles dans `Backend/package.json` et `Frontend/package.json`. Les tests fonctionnels de la médiathèque et du lecteur seront ajoutés avec leurs fonctionnalités ; ne présentez pas un test non implémenté comme une vérification passée.

## Signaler un problème

Ouvrez une issue avec les étapes de reproduction, le résultat attendu, le résultat observé et les informations utiles sur le système. Ne publiez pas de secrets, de données personnelles ou de détails exploitables sur une faille.
