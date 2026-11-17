# ADR 001 — Application desktop Linux

- **Statut :** Proposed (à valider)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

EpiKodi doit être un media center utilisable sur un ordinateur Linux, avec une interface plein écran adaptée à un téléviseur. Le projet dispose déjà d'une interface React/TypeScript et d'un backend NestJS/TypeScript.

Il faut choisir comment empaqueter et exécuter l'application comme un logiciel desktop, sans transformer le lecteur vidéo en simple lecteur HTML du navigateur.

## Options envisagées

1. **Tauri** : affiche l'interface web dans une WebView et fournit une couche native en Rust.
2. **Electron** : embarque Chromium et Node.js avec l'application.
3. **Application native** : interface développée avec un toolkit Linux natif.

## Décision proposée

Étudier et retenir **Tauri** pour héberger l'interface React existante dans une application desktop Linux.

Le backend NestJS devra être lancé et arrêté avec l'application, ou être intégré dans un processus local géré par celle-ci. Le mécanisme exact de démarrage, de supervision et de communication entre Tauri et NestJS devra être prototypé avant validation définitive.

## Conséquences

### Positives
- Réutilisation de l'interface React/TypeScript existante.
- Application distribuable comme logiciel desktop.
- Couche native disponible pour accéder aux fonctionnalités du système.

### Négatives et risques
- Il faut maîtriser les échanges entre Rust, le frontend et le backend NestJS.
- Il faut gérer le cycle de vie du backend local.
- La WebView ne doit pas être utilisée comme moteur de lecture média principal.

## Validation nécessaire

- Construire un prototype Linux qui démarre l'interface et le backend.
- Vérifier la génération d'un paquet installable.
- Vérifier le démarrage et l'arrêt propres de tous les processus.
