# ADR 005 — Analyse et surveillance de la médiathèque

- **Statut :** Accepted (méthode d'accès SMB à valider par prototype)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

L'utilisateur ajoute depuis l'interface des dossiers locaux et des partages réseau SMB (NAS, box, autre ordinateur), avec une adresse et des identifiants si besoin. L'application analyse les fichiers existants, puis ne traite que les fichiers ajoutés, modifiés ou supprimés.

Un partage lent, inaccessible ou supprimé doit être géré proprement : la médiathèque reste consultable et l'utilisateur est informé.

## Options envisagées

1. **Analyse ponctuelle** : rescanner à la demande ou à intervalle régulier.
2. **Surveillance par événements** : écouter les changements signalés par le système de fichiers.
3. **Approche hybride** : analyse initiale, puis événements quand ils sont fiables et rescan périodique sinon.

## Décision

Adopter l'**approche hybride** :

| Source | Analyse initiale | Changements |
|---|---|---|
| Dossier local | Parcours avec Node.js `fs` | Événements **Chokidar** + rescan de contrôle au démarrage |
| Partage SMB | Parcours du partage | **Rescan périodique** : les partages réseau ne signalent pas les changements faits par d'autres machines |

### Analyse incrémentale

- Chaque fichier est enregistré avec son chemin, sa taille et sa date de modification.
- Un rescan compare ces informations à la base : seuls les fichiers nouveaux, modifiés ou disparus sont traités (reconnaissance, enrichissement).
- L'analyse s'exécute en tâche de fond. Sa progression est diffusée à l'interface sans la bloquer.
- Les tags audio sont lus avec **`music-metadata`**.

### Sources indisponibles

- Les accès réseau ont un délai maximal (timeout).
- Une source injoignable passe à l'état « hors ligne » : ses médias restent visibles mais ne peuvent pas être lus, et l'utilisateur est prévenu.
- Une source hors ligne n'entraîne **aucune suppression** en base. Seul un rescan réussi peut constater qu'un fichier a disparu.

### Accès aux partages SMB (à valider)

Le montage système (`mount.cifs`) est exclu : il demande les droits administrateur et un fichier d'identifiants en clair. L'accès doit se faire en espace utilisateur. Candidats à comparer par prototype :

1. **GVfs (`gio mount smb://…`)** : montage utilisateur sans droits root. Le partage apparaît comme un dossier lisible par Node.js et par libmpv.
2. **Client SMB intégré** (bibliothèque Node.js ou Rust) : lecture directe du partage par le backend, puis transmission du flux au lecteur.
3. **Lecture `smb://` par libmpv** : possible seulement si FFmpeg est compilé avec libsmbclient. Ça ne couvre que la lecture, pas le scan.

Les identifiants sont fournis à ce mécanisme depuis le trousseau (ADR-008), jamais écrits dans un fichier.

## Conséquences

### Positives
- Les dossiers locaux sont mis à jour presque immédiatement.
- Les partages réseau restent cohérents grâce au rescan, même sans événements.
- Une coupure réseau ne vide pas la médiathèque.

### Négatives et risques
- Les changements sur un partage SMB ne sont visibles qu'au rescan suivant.
- La méthode d'accès SMB reste à prouver et peut ajouter une dépendance système (GVfs).
- Les gros dossiers demandent une file de traitement et une limite de parallélisme.

## Validation

- Tests : analyse initiale ; ajout, modification, suppression et renommage d'un fichier ; source indisponible pendant l'analyse.
- Prototype SMB avec le serveur Samba du Docker Compose : ajout depuis l'interface, analyse, lecture, puis arrêt du conteneur pour vérifier le passage « hors ligne ».
- Mesure du temps d'analyse d'une médiathèque de 1 000 fichiers.
