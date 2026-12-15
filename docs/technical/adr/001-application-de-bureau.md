# ADR 001 — Application de bureau Linux

- **Statut :** Acceptée (processus auxiliaire intégré ; validation graphique à compléter)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le centre multimédia doit être une application Linux lancée en plein écran, avec une interface adaptée à un téléviseur. L'équipe développe l'interface en React/TypeScript et le serveur avec NestJS/TypeScript.

Il faut choisir comment créer le paquet de l'application, comment exécuter le serveur chez l'utilisateur et où placer le code natif (lecteur, trousseau système), sans utiliser le lecteur vidéo de la WebView.

## Options envisagées

1. **Tauri 2** : interface web dans la WebView du système, couche native en Rust, paquets légers.
2. **Electron** : embarque Chromium et Node.js ; paquets lourds, mais Node.js disponible directement.
3. **Application native** (GTK, Qt) : interface à réécrire entièrement, sans réutiliser React.

## Décision

Utiliser **Tauri 2** :

- la fenêtre Tauri affiche l'interface React en plein écran ;
- la couche **Rust** pilote libmpv (ADR-002), accède au trousseau (ADR-008) et supervise le serveur ;
- le serveur NestJS est regroupé en un script JavaScript, puis embarqué dans un exécutable Node SEA 24 déclaré comme processus auxiliaire (*sidecar*) Tauri ;
- au démarrage, Tauri choisit un port local disponible et passe au processus auxiliaire le port et un jeton d'arrêt aléatoire ;
- l'interface récupère l'URL du serveur par la commande Tauri `backend_url`, puis appelle son API HTTP sur `127.0.0.1` ;
- le serveur n'écoute que sur l'interface de bouclage locale et n'accepte la demande d'arrêt qu'avec le jeton transmis par Tauri.

### Cycle de vie du processus auxiliaire

1. Tauri réserve un port sur `127.0.0.1` et crée un jeton d'arrêt.
2. Tauri lance le processus auxiliaire avec `PORT` et `VIDORA_SHUTDOWN_TOKEN`.
3. Tauri attend une réponse positive à `GET /api/health` avant de finir son initialisation.
4. Si le processus s'arrête de façon inattendue, Tauri en informe l'interface.
5. À la fermeture, Tauri appelle `POST /internal/shutdown`. NestJS ferme l'application avec `app.close()` ; Tauri termine le processus si le délai de secours est dépassé.

Le redémarrage automatique du serveur après un arrêt inattendu reste à implémenter.

## Conséquences

### Positives
- Réutilisation de l'interface React existante.
- Paquet plus léger qu'avec Electron, WebView fournie par le système.
- Couche native disponible pour libmpv et libsecret.
- Le serveur utilise Node SEA 24, indépendant de Node.js installé sur le système.

### Négatives et risques
- Deux environnements d'exécution à maintenir (Rust et Node.js).
- La compilation du processus auxiliaire dépend de Node SEA 24, esbuild et postject. Les futurs modules Node natifs devront avoir une procédure d'intégration dédiée.
- La WebView Linux (WebKitGTK) diffère de Chromium : l'interface doit y être testée (WebdriverIO + `tauri-driver`).

## Validation

- Le processus auxiliaire Node SEA a été généré ; son état de santé, l'origine CORS Tauri et son arrêt authentifié ont été vérifiés.
- Le paquet `.deb` de débogage a été généré. L'ouverture de la fenêtre en plein écran reste à vérifier dans une session graphique.
