# ADR 001 — Application desktop Linux

- **Statut :** Accepted (prototype Tauri et sidecar intégré ; validation graphique Linux à compléter)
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
- la couche **Rust** pilote libmpv (ADR-002), accède au trousseau (ADR-008) et supervise le backend ;
- le backend NestJS est compilé en un script CommonJS puis embarqué dans un exécutable Node SEA 24, déclaré comme *sidecar* Tauri ;
- Tauri choisit un port local disponible et lance le sidecar avec ce port et un jeton d'arrêt aléatoire ;
- le frontend récupère l'URL via une commande Tauri, puis communique avec NestJS en HTTP sur `127.0.0.1` ;
- le backend n'écoute que sur l'interface loopback. Il accepte l'arrêt uniquement avec le jeton privé transmis par Tauri.

### Cycle de vie du sidecar

1. Tauri réserve un port loopback et crée un jeton aléatoire pour l'arrêt.
2. Tauri démarre le sidecar en lui passant `PORT` et `VIDORA_SHUTDOWN_TOKEN`.
3. Tauri attend `/api/health` avant de terminer son initialisation et d'afficher l'interface.
4. React obtient l'URL du backend avec la commande Tauri `backend_url` et vérifie l'état via `/api/health`. Tauri signale à l'interface l'arrêt inattendu du sidecar.
5. À la fermeture, Tauri appelle `POST /internal/shutdown`. NestJS ferme son application avec `app.close()` ; Tauri termine le processus après un court délai si nécessaire.

Le redémarrage automatique après une panne inattendue n'est pas encore implémenté.

## Conséquences

### Positives
- Réutilisation de l'interface React existante.
- Paquet plus léger qu'avec Electron, WebView fournie par le système.
- Couche native disponible pour libmpv et libsecret.
- Le backend utilise sa propre version de Node.js, indépendante de celle du système.

### Négatives et risques
- Deux runtimes à maintenir (Rust et Node.js) ; le contrôle local utilise HTTP loopback et une commande Tauri pour découvrir le port.
- La génération du sidecar utilise Node SEA, esbuild et postject. Les dépendances natives Node devront être embarquées séparément si elles sont ajoutées.
- La WebView Linux (WebKitGTK) diffère de Chromium : l'interface doit y être testée (WebdriverIO + `tauri-driver`).

## Validation

- Le binaire SEA a été généré et son endpoint de santé testé ; l'arrêt authentifié termine le processus.
- Le build Tauri et l'ouverture de la fenêtre restent à valider sur Linux avec les dépendances système WebKitGTK/GTK installées.
- Le paquet `.deb` et l'absence de dépendance à Node.js système restent à valider avec le build Tauri.
