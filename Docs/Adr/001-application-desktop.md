# ADR 001 — Application desktop Linux

- **Statut :** Accepted
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le media center doit être une application de bureau Linux lancée en plein écran, avec une interface adaptée à un téléviseur. L'équipe développe l'interface en React/TypeScript et le backend en NestJS/TypeScript.

Il faut choisir comment empaqueter l'application, comment exécuter le backend chez l'utilisateur, et où placer le code natif (lecteur, trousseau système), sans utiliser le lecteur vidéo de la WebView.

## Options envisagées

1. **Tauri 2** : interface web dans la WebView du système, couche native en Rust, paquets légers.
2. **Electron** : embarque Chromium et Node.js ; paquets lourds, mais Node.js disponible directement.
3. **Application native** (GTK, Qt) : interface à réécrire entièrement, sans réutiliser React.

## Décision

Utiliser **Tauri 2** :

- la fenêtre Tauri affiche l'interface React en plein écran ;
- la couche **Rust** pilote libmpv (ADR-002), accède au trousseau (ADR-008) et gère le cycle de vie du backend ;
- le backend NestJS tourne dans un **binaire Node.js embarqué**, déclaré comme *sidecar* Tauri, lancé au démarrage de l'application et arrêté à sa fermeture ;
- le frontend appelle la couche native par des **Tauri Commands** ;
- le backend et la couche Rust communiquent par un **socket Unix** échangeant des messages JSON.

### Cycle de vie du sidecar

1. Tauri crée un répertoire d'exécution privé (`$XDG_RUNTIME_DIR/<produit>/`) et y ouvre le socket Unix.
2. Tauri lance le sidecar Node.js en lui passant le chemin du socket et le port de l'API par variables d'environnement.
3. Tauri attend que le backend réponde à un contrôle de santé avant d'afficher l'interface.
4. Si le backend s'arrête de façon inattendue, Tauri l'indique à l'utilisateur et le relance.
5. À la fermeture, Tauri demande un arrêt propre, puis termine le processus après un délai.

## Conséquences

### Positives
- Réutilisation de l'interface React existante.
- Paquet plus léger qu'avec Electron, WebView fournie par le système.
- Couche native disponible pour libmpv et libsecret.
- Le backend utilise sa propre version de Node.js, indépendante de celle du système.

### Négatives et risques
- Deux runtimes à maintenir (Rust et Node.js) et un protocole à documenter entre eux.
- Le paquet doit contenir Node.js, le build NestJS et ses modules natifs (ADR-010).
- La WebView Linux (WebKitGTK) diffère de Chromium : l'interface doit y être testée (WebdriverIO + `tauri-driver`).

## Validation

- Prototype : la fenêtre s'ouvre en plein écran, le sidecar démarre, l'interface reçoit une réponse du backend.
- Fermeture de l'application : aucun processus Node.js ne reste actif.
- Le paquet `.deb` produit fonctionne sur une machine Linux sans Node.js installé.
