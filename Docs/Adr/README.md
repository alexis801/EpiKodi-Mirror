# Architecture Decision Records (ADR)

Ce dossier contient les décisions d'architecture du projet EpiKodi.

## Convention

Chaque ADR décrit :
- le contexte et le problème ;
- les options envisagées ;
- la décision retenue ;
- les conséquences positives, négatives et les points à surveiller.

Les décisions ci-dessous sont des **propositions initiales** à valider par l'équipe. Passez leur statut à `Accepted` uniquement après discussion et validation.

## Liste des ADR

| ADR | Sujet |
|---|---|
| [001](001-application-desktop.md) | Application desktop Linux |
| [002](002-moteur-de-lecture.md) | Moteur de lecture audio/vidéo |
| [003](003-base-de-donnees.md) | Persistance des données |
| [004](004-api-telecommande.md) | API de la télécommande |
| [005](005-analyse-mediatheque.md) | Analyse et surveillance de la médiathèque |
| [006](006-metadonnees.md) | Récupération des métadonnées |
| [007](007-architecture-extensions.md) | Architecture des extensions |

Un ADR validé ne doit pas être réécrit pour masquer une ancienne décision. Si la décision change, créez un nouvel ADR qui référence celui qu'il remplace.
