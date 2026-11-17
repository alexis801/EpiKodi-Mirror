# ADR 005 — Analyse et surveillance de la médiathèque

- **Statut :** Proposed (à valider)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

L'utilisateur doit pouvoir ajouter des dossiers locaux et des partages réseau SMB/NAS. L'application doit analyser les fichiers existants puis détecter les ajouts, modifications et suppressions sans devoir refaire systématiquement une analyse complète.

## Options envisagées

1. **Analyse ponctuelle** : rescanner les dossiers à la demande ou à intervalle régulier.
2. **Surveillance par événements** : écouter les changements signalés par le système de fichiers.
3. **Approche hybride** : analyse initiale/incrémentale complétée par une surveillance des événements.

## Décision proposée

Adopter une **approche hybride** :
- effectuer une analyse initiale lors de l'ajout d'une source ;
- comparer les fichiers découverts avec les entrées enregistrées en base ;
- utiliser un mécanisme de surveillance, par exemple Chokidar dans l'environnement Node.js, pour détecter les changements ;
- prévoir une nouvelle analyse de vérification, car les événements peuvent être manqués.

Les partages SMB seront accessibles via les mécanismes de montage et permissions du système Linux. L'application ne doit pas supposer que tous les partages réseau sont toujours disponibles.

## Conséquences

### Positives
- Les ajouts et suppressions peuvent être détectés sans rescanner toute la bibliothèque en permanence.
- Une analyse de vérification permet de corriger les événements manqués.
- Le traitement peut être organisé source par source.

### Négatives et risques
- La surveillance des partages réseau peut varier selon le montage et le système.
- Les gros dossiers nécessitent une analyse asynchrone et une gestion de progression.
- Il faut éviter de bloquer l'interface pendant l'analyse.

## Validation nécessaire

Tester l'analyse initiale, la détection d'un nouveau fichier, la modification/suppression d'un fichier et le comportement lorsque le partage SMB devient indisponible.
