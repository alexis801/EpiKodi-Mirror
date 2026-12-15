# ADR 008 — Stockage des secrets

- **Statut :** Acceptée
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le centre multimédia manipule des secrets :

- les identifiants des partages SMB saisis par l'utilisateur ;
- la clé de signature des JWT de la télécommande (ADR-004) ;
- éventuellement la clé d'API TMDB saisie par l'utilisateur (ADR-006).

Le cahier des charges impose que les identifiants des partages soient stockés de façon sécurisée, jamais en clair.

## Options envisagées

1. **Base SQLite en clair** : interdit par le cahier des charges.
2. **Chiffrement dans la base avec une clé locale** : la clé doit elle-même être protégée quelque part.
3. **Trousseau du système (Secret Service via libsecret)** : stockage chiffré géré par le bureau Linux (GNOME Keyring, KWallet), déverrouillé à l'ouverture de session.

## Décision

Stocker les secrets dans le **trousseau du système via libsecret / Secret Service**.

- L'accès au trousseau est fait par la **couche Rust** de Tauri. Le canal par lequel le serveur NestJS lui demandera un secret reste à définir ; l'API HTTP locale de l'ADR-001 ne transporte pas les secrets du trousseau.
- La base SQLite ne contient qu'un **identifiant de référence**, jamais le secret.
- Les secrets n'apparaissent ni dans les journaux, ni dans les messages d'erreur, ni dans les réponses de l'API.
- **Sans trousseau disponible** (session sans Secret Service) : le secret n'est pas enregistré. Il est demandé à l'utilisateur pour la session en cours, et l'utilisateur est informé de la limite.

## Conséquences

### Positives
- Aucun secret en clair sur le disque.
- Mécanisme standard du bureau Linux.

### Négatives et risques
- Dépendance au service Secret Service, absent de certains environnements minimaux.
- Les secrets ne sont pas inclus dans une sauvegarde du fichier de base : il faudra les ressaisir après une réinstallation.

## Validation

- Test : après ajout d'un partage SMB, le mot de passe n'apparaît ni dans le fichier SQLite ni dans les journaux.
- Test manuel sans Secret Service : le produit reste utilisable et informe l'utilisateur.
