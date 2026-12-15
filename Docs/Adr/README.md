# Architecture Decision Records (ADR)

Ce dossier contient les décisions d'architecture du projet EpiKodi. La stack complète est présentée dans [Choix-Techniques.md](../Choix-Techniques.md).

## Convention

Chaque ADR décrit :
- le contexte et le problème ;
- les options envisagées ;
- la décision retenue ;
- les conséquences positives, négatives et les points à surveiller ;
- la manière de valider la décision.

Statuts :
- `Proposed` : en discussion ;
- `Accepted` : validé par l'équipe ; une mention entre parenthèses signale un point de mise en œuvre encore à prouver par prototype ;
- `Superseded by ADR-XXX` : remplacé par un ADR plus récent.

## Liste des ADR

| ADR | Sujet | Statut |
|---|---|---|
| [001](001-application-desktop.md) | Application desktop Linux (Tauri 2 + sidecar Node SEA) | Accepted, validation graphique Linux à compléter |
| [002](002-moteur-de-lecture.md) | Moteur de lecture (libmpv piloté par Rust) | Accepted, affichage vidéo à valider |
| [003](003-base-de-donnees.md) | Base de données (SQLite + Prisma 7) | Accepted |
| [004](004-api-telecommande.md) | API de contrôle et appairage (REST + WebSocket, JWT) | Accepted |
| [005](005-analyse-mediatheque.md) | Analyse et surveillance de la médiathèque | Accepted, accès SMB à valider |
| [006](006-metadonnees.md) | Reconnaissance et métadonnées | Accepted |
| [007](007-architecture-extensions.md) | Architecture des extensions | Accepted, isolation réseau à valider |
| [008](008-stockage-des-secrets.md) | Stockage des secrets (libsecret) | Accepted |
| [009](009-format-du-theme.md) | Format du thème (JSON + variables CSS) | Accepted |
| [010](010-packaging-et-ci-cd.md) | Packaging Linux et pipeline CI/CD | Accepted, contenu du paquet à valider |

Un ADR accepté n'est pas réécrit pour masquer une ancienne décision. Si une décision change, un nouvel ADR est créé : il référence celui qu'il remplace, et l'ancien passe au statut `Superseded`.
