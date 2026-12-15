# ADR 010 — Packaging Linux et pipeline CI/CD

- **Statut :** Accepted (contenu exact du paquet à valider par prototype)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le cahier des charges impose :

- une intégration continue déclenchée à chaque pull request : lint, tests du media center, des extensions et de la télécommande, build ;
- qu'une pull request dont le pipeline échoue ne puisse pas être mergée ;
- qu'à chaque merge sur la branche principale, la CI produise un paquet Linux installable (AppImage, Flatpak ou `.deb`), disponible en artefact ;
- que les secrets du pipeline soient stockés dans les secrets GitHub.

Le paquet doit contenir l'application Tauri, le backend NestJS avec son runtime Node.js, et dépendre de libmpv.

## Options envisagées

1. **`.deb`** : généré directement par le bundler Tauri, dépendances déclarées et installées par `apt`.
2. **AppImage** : un seul fichier exécutable sur la plupart des distributions, mais toutes les bibliothèques (dont libmpv) doivent être embarquées.
3. **Flatpak** : très isolé, mais l'accès aux partages réseau et au trousseau demande des autorisations supplémentaires.

## Décision

Produire un **paquet `.deb`** avec le bundler Tauri. Une **AppImage** pourra être ajoutée ensuite.

### Contenu du paquet
- Le binaire Tauri et l'interface React compilée.
- Le **sidecar** : exécutable Node SEA 24 contenant le backend NestJS regroupé ; les futurs modules natifs devront être embarqués avec une procédure adaptée.
- Dépendances déclarées : `libmpv2`, `libwebkit2gtk-4.1-0`, `libsecret-1-0`.

### Pipeline GitHub Actions

| Déclencheur | Étapes |
|---|---|
| Pull request vers `main` ou `dev` | Lint, formatage, test backend, builds frontend/backend et build Linux Tauri du paquet `.deb` |
| Push sur `main` ou `dev` | Mêmes vérifications ; le paquet `.deb` est téléversé en artefact |
| Tag `vX.Y.Z` | Paquet joint à une release GitHub (bonus) |

- Les vérifications sont déclarées **obligatoires** dans la protection de la branche `main`.
- Les tests n'appellent aucune API externe (réponses simulées) : aucun secret n'est nécessaire pour les tests.
- La clé TMDB éventuellement injectée au build vient des **secrets GitHub**.
- Le badge d'état du pipeline figure dans le README.

## Conséquences

### Positives
- Paquet généré nativement par Tauri, installable avec `apt`.
- Dépendances système gérées par la distribution.
- Chaque merge produit un paquet testable.

### Négatives et risques
- Le `.deb` cible Debian/Ubuntu. Les autres distributions attendront l'AppImage.
- Node SEA et le sidecar doivent être construits avec la version de Node.js ciblée (Node 24) ; les modules natifs futurs devront être compilés pour le même runtime.
- Les tests desktop (WebdriverIO + `tauri-driver`) demandent un serveur d'affichage virtuel (Xvfb) dans la CI.

## Validation

Le paquet produit par la CI s'installe sur une machine Ubuntu propre, sans Node.js, et l'application démarre avec la médiathèque de démonstration.
