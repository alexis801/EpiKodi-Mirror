# ADR 002 — Moteur de lecture audio/vidéo

- **Statut :** Proposed (à valider)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le media center doit lire des formats audio et vidéo courants, permettre le choix des pistes audio et des sous-titres SRT, reprendre une lecture à sa position précédente et enchaîner les épisodes.

Le cahier des charges impose une véritable bibliothèque native de lecture. Le lecteur vidéo HTML de React ou de la WebView ne suffit donc pas.

## Options envisagées

1. **libmpv** : bibliothèque native issue du lecteur mpv, intégrable dans une application.
2. **libVLC** : bibliothèque de lecture issue de VLC.
3. **GStreamer** : framework multimédia modulaire basé sur des pipelines.

## Décision proposée

Évaluer **libmpv** comme moteur de lecture principal, car il fournit un moteur de lecture complet et peut être piloté par une application externe.

L'interface React ne doit pas décoder directement les médias. Elle transmet les commandes au composant de lecture natif via une interface contrôlée.

## Conséquences

### Positives
- Lecture indépendante du lecteur HTML de la WebView.
- Contrôle programmatique de la lecture et récupération de son état.
- Prise en charge de nombreux formats et fonctionnalités multimédias.

### Négatives et risques
- L'intégration native avec Tauri/Rust et le backend doit être prototypée.
- Il faut distribuer les dépendances nécessaires avec le logiciel ou documenter leur installation.
- Il faut tester les pistes audio, les sous-titres, la reprise et l'enchaînement sur Linux.

## Validation nécessaire

Réaliser un prototype qui lit une vidéo et un fichier audio, change de piste audio, charge un SRT, met en pause et retourne la position courante.
