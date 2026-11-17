# ADR 004 — API de la télécommande mobile

- **Statut :** Proposed (à valider)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Un téléphone doit pouvoir contrôler le media center depuis le réseau local. Le cahier des charges demande une page web servie par le media center, un appairage par QR code et un code affiché sur le téléviseur.

Une application mobile native n'est pas nécessaire.

## Options envisagées

1. **HTTP/REST uniquement** : commandes et consultation ponctuelle de l'état.
2. **WebSocket uniquement** : commandes et événements sur une connexion persistante.
3. **HTTP/REST + WebSocket** : REST pour les opérations ponctuelles et WebSocket pour les mises à jour en temps réel.

## Décision proposée

Utiliser **HTTP/REST et WebSocket** :
- REST pour demander l'appairage et envoyer les commandes simples ;
- WebSocket pour transmettre l'état du lecteur et les événements en temps réel.

La page de télécommande sera hébergée par le media center et accessible depuis le navigateur du téléphone.

## Appairage proposé

1. Le media center génère un code temporaire.
2. Le téléviseur affiche un QR code contenant l'adresse locale et les informations nécessaires pour commencer l'appairage.
3. L'utilisateur ouvre la page sur son téléphone et saisit ou confirme le code.
4. Le serveur valide le code et crée une session de télécommande.
5. Le code expire et ne peut pas être réutilisé indéfiniment.

## Conséquences

### Positives
- Aucun développement d'application mobile native.
- Compatible avec les navigateurs mobiles.
- WebSocket permet de synchroniser l'interface avec l'état du lecteur.

### Négatives et risques
- Il faut sécuriser l'appairage et les sessions.
- Il faut gérer les déconnexions et reconnexions.
- L'accès doit être limité au réseau et aux appareils autorisés selon les règles définies par le projet.

## Validation nécessaire

Tester l'appairage depuis un téléphone, l'envoi des commandes lecture/pause/volume et la mise à jour de l'état sans rechargement de la page.
