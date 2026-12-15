# Décisions d’architecture (ADR)

Ce dossier regroupe les décisions d’architecture de Vidora. La pile technique est présentée dans [les choix techniques](../choix-techniques.md).

## Convention

Chaque ADR décrit :
- le contexte et le problème ;
- les options envisagées ;
- la décision retenue ;
- les conséquences positives, négatives et les points à surveiller ;
- la manière de valider la décision.

Statuts :
- `Proposée` : en discussion ;
- `Acceptée` : validée par l’équipe ; une précision entre parenthèses indique ce qui reste à valider ;
- `Remplacée par ADR-XXX` : remplacée par une décision plus récente.

## Liste des ADR

| ADR | Sujet | Statut |
|---|---|---|
| [001](001-application-de-bureau.md) | Application de bureau Linux (Tauri 2 + processus auxiliaire Node SEA) | Acceptée |
| [002](002-moteur-de-lecture.md) | Moteur de lecture (libmpv piloté par Rust) | Acceptée, affichage vidéo à valider |
| [003](003-base-de-donnees.md) | Base de données (SQLite + Prisma 7) | Acceptée |
| [004](004-api-telecommande.md) | API de contrôle et appairage (REST + WebSocket, JWT) | Acceptée |
| [005](005-analyse-mediatheque.md) | Analyse et surveillance de la médiathèque | Acceptée, accès SMB à valider |
| [006](006-metadonnees.md) | Reconnaissance et métadonnées | Acceptée |
| [007](007-architecture-extensions.md) | Architecture des extensions | Acceptée, isolation réseau à valider |
| [008](008-stockage-des-secrets.md) | Stockage des secrets (libsecret) | Acceptée |
| [009](009-format-du-theme.md) | Format du thème (JSON + variables CSS) | Acceptée |
| [010](010-paquet-linux-et-ci-cd.md) | Paquet Linux et intégration continue | Acceptée, contenu du paquet à valider |

Une décision acceptée n’est pas réécrite pour masquer une ancienne décision. Si une décision change, un nouvel ADR est créé : il référence celui qu'il remplace, et l’ancien passe au statut `Remplacée par ADR-XXX`.
