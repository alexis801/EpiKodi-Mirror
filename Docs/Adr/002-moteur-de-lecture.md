# ADR 002 — Moteur de lecture audio/vidéo

- **Statut :** Accepted (mode d'affichage de la vidéo à valider par prototype)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le media center doit lire les formats audio et vidéo courants (MP4, MKV, WebM), permettre le choix de la piste audio et des sous-titres SRT, reprendre une lecture à sa position précédente et enchaîner les épisodes.

Le cahier des charges impose une vraie bibliothèque de lecture. Le lecteur HTML de la WebView, y compris dans une application Tauri, est exclu.

## Options envisagées

1. **libmpv** : bibliothèque du lecteur mpv, très complète, pilotable par propriétés et commandes, avec événements.
2. **libVLC** : bibliothèque de VLC, complète mais avec une API plus lourde à intégrer depuis Rust.
3. **GStreamer** : framework de pipelines multimédia, très souple mais demande plus de code pour un lecteur complet.

## Décision

Utiliser **libmpv**, pilotée par la **couche Rust** de Tauri.

- Le frontend React envoie ses commandes (lecture, pause, avance, piste audio, sous-titres) par des **Tauri Commands**.
- Le backend NestJS recevra les commandes de la télécommande. Le canal de contrôle entre NestJS et la couche Rust reste à définir ; le HTTP loopback de l'ADR-001 sert actuellement à React pour joindre l'API, pas au contrôle du lecteur.
- La couche Rust diffuse les événements de libmpv (position, durée, état, fin de fichier) au frontend et au backend. Le backend les relaie aux téléphones par WebSocket et enregistre la position pour la reprise de lecture.

Le frontend ne décode jamais de média.

### Affichage de la vidéo (à valider)

| Option | Principe | Risque |
|---|---|---|
| A. API de rendu libmpv | libmpv dessine dans une surface OpenGL intégrée à la fenêtre Tauri | Intégration délicate avec WebKitGTK, surtout sous Wayland |
| B. Fenêtre dédiée | libmpv ouvre sa propre fenêtre plein écran au-dessus de l'interface pendant la lecture | Gestion du focus et de la superposition entre les deux fenêtres |

Le prototype doit choisir entre A et B. Le choix sera ajouté à cet ADR.

## Conséquences

### Positives
- Lecture native indépendante de la WebView.
- MP4, MKV, WebM, pistes audio et sous-titres SRT pris en charge par libmpv.
- Un seul point de contrôle du lecteur (Rust), utilisé à la fois par l'interface et par la télécommande.

### Négatives et risques
- Dépendance native : `libmpv2` doit être déclarée dans le paquet `.deb` ou embarquée dans l'AppImage.
- Le canal de contrôle entre NestJS et Rust reste à choisir, versionner et tester avant l'intégration de la télécommande.
- L'affichage de la vidéo doit être testé sous X11 et sous Wayland.

## Validation

Prototype qui lit une vidéo MKV et un fichier audio, met en pause, se déplace dans le média, change de piste audio, charge un SRT et renvoie la position courante, sur une session X11 et une session Wayland.
