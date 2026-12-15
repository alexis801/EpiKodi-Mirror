# Extensions

Le système d'extensions est défini dans [ADR 007](../technical/adr/007-architecture-extensions.md). Il n'est pas encore implémenté dans le dépôt.

## Architecture prévue

- Chaque extension est un programme Node.js exécuté dans un processus distinct.
- Une archive d'extension contient un manifeste `manifest.json` et le code associé.
- Le manifeste déclare le type (`source` ou `widget`), la version du protocole et les permissions demandées. Il est validé par un schéma JSON.
- L'extension échange des messages JSON avec l'hôte du serveur par IPC (communication entre processus). Elle n'accède directement ni à SQLite ni au trousseau système.
- Une extension de source fournit des médias ; une extension de type `widget` fournit une description de contenu affichée comme module d’accueil. Aucun code d'interface fourni par l'extension n'est exécuté.

Le protocole, l'isolation réseau, l'installation et le cycle de vie devront être documentés et testés avec l'implémentation.
