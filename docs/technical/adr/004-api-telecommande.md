# ADR 004 — API de contrôle et appairage de la télécommande

- **Statut :** Acceptée
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Un téléphone doit pouvoir piloter le centre multimédia depuis le réseau local, sans application à installer : la télécommande est une page web servie par le centre multimédia, ouverte en scannant un QR code. L'API ne doit accepter que les téléphones appairés, et tous les échanges doivent être authentifiés.

Le code repris du tableau de bord contient une connexion OAuth2 (Google, GitHub, Microsoft) avec comptes utilisateurs. Elle ne convient pas : le produit doit fonctionner sans internet, un secret OAuth ne peut pas être livré dans un paquet distribué, et un téléviseur n'a ni souris ni clavier.

## Options envisagées

1. **REST uniquement** : simple, mais l'état du lecteur doit être interrogé en boucle.
2. **WebSocket uniquement** : temps réel, mais moins pratique pour les requêtes ponctuelles et la documentation.
3. **REST + WebSocket** : REST pour les commandes et la médiathèque, WebSocket pour les événements.

## Décision

Utiliser **REST + WebSocket**, exposés par NestJS :

- **REST** : appairage, navigation (haut, bas, gauche, droite, OK, retour), lecture, volume, parcours et recherche de la médiathèque, lancement d'un média ;
- **WebSocket** avec la bibliothèque **`ws`** (adaptateur `@nestjs/platform-ws`) : état du lecteur, média en cours, progression, volume.

L'authentification par OAuth2 et par comptes utilisateurs est retirée. L'authentification repose sur **l'appairage + JWT**.

### Appairage

1. Depuis l'interface de salon, l'utilisateur lance l'appairage. Le serveur génère un **code à 6 chiffres**, à usage unique, valable 2 minutes.
2. Le téléviseur affiche le code et un **QR code** contenant l'adresse locale de la télécommande.
3. Le téléphone ouvre la page et saisit le code.
4. Le serveur vérifie le code, enregistre l'appareil et renvoie un **JWT** identifiant cet appareil.
5. Le code est invalidé. Les essais sont limités (rate-limit) pour empêcher de deviner le code.

### Jetons

- Les JWT sont signés avec une clé générée au premier lancement et stockée dans le trousseau (ADR-008).
- Chaque jeton contient l'identifiant de l'appareil. Le serveur vérifie à chaque requête que l'appareil est toujours autorisé : un appareil supprimé depuis l'interface de salon perd l'accès immédiatement.
- Le jeton est envoyé dans l'en-tête `Authorization` pour REST, et dans le premier message de la connexion WebSocket (les navigateurs ne permettent pas d'ajouter des en-têtes à un WebSocket).
- CORS est limité à l'origine de la télécommande.

## Conséquences

### Positives
- Aucune application mobile, compatible avec Safari (iOS) et Chrome (Android).
- Interface synchronisée en temps réel avec le lecteur.
- Pas de dépendance à internet ni à un fournisseur d'identité.

### Négatives et risques
- Sur le réseau local, les échanges passent en HTTP non chiffré. Cette limite est documentée : le jeton protège l'accès, pas la confidentialité du trafic.
- Les déconnexions et reconnexions WebSocket doivent être gérées côté téléphone.
- Le code d'authentification OAuth et les écrans de connexion/inscription hérités du tableau de bord ont été retirés du socle.

## Validation

Tests automatisés : code expiré, invalide ou réutilisé refusé ; requête sans jeton refusée ; appareil révoqué refusé. Test manuel sur un iPhone (Safari) et un Android (Chrome) : appairage, commandes, mise à jour de l'état sans recharger la page.
