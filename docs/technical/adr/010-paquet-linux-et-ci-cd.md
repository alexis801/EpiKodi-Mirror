# ADR 010 — Paquet Linux et intégration continue

- **Statut :** Acceptée (contenu exact du paquet à valider par prototype)
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le cahier des charges impose :

- une intégration continue déclenchée à chaque demande de fusion : analyse statique, tests du centre multimédia, des extensions et de la télécommande, compilation ;
- qu'une demande de fusion dont le pipeline échoue ne puisse pas être fusionnée ;
- qu'à chaque fusion sur la branche principale, la CI produise un paquet Linux installable (AppImage, Flatpak ou `.deb`), disponible en artefact ;
- que les secrets du pipeline soient stockés dans les secrets GitHub.

Le paquet doit contenir l'application Tauri, le serveur NestJS dans un exécutable Node SEA 24, et dépendre de libmpv.

## Options envisagées

1. **`.deb`** : généré par l'outil Tauri, dépendances déclarées et installées par `apt`.
2. **AppImage** : un seul fichier exécutable sur la plupart des distributions, mais toutes les bibliothèques (dont libmpv) doivent être embarquées.
3. **Flatpak** : très isolé, mais l'accès aux partages réseau et au trousseau demande des autorisations supplémentaires.

## Décision

Produire un **paquet `.deb`** avec l’outil Tauri. Une **AppImage** pourra être ajoutée ensuite.

### Contenu du paquet
- Le binaire Tauri et l'interface React compilée.
- Le processus auxiliaire : exécutable Node SEA 24 contenant le serveur NestJS regroupé. Les éventuels modules natifs devront être compilés pour cet environnement d’exécution.
- Dépendances déclarées : `libmpv2`, `libwebkit2gtk-4.1-0`, `libsecret-1-0`.

### Pipeline GitHub Actions

| Déclencheur | Étapes |
|---|---|
| Demande de fusion | oxlint, `prettier --check`, `cargo fmt --check`, `cargo clippy -- -D warnings`, Vitest, `cargo test`, Playwright (télécommande), compilation |
| Fusion sur `main` | Étapes ci-dessus + `tauri build` → paquet `.deb` publié en artefact |
| Étiquette `vX.Y.Z` | Paquet joint à une publication GitHub (bonus) |

- Les vérifications sont déclarées **obligatoires** dans la protection de la branche `main`.
- Les tests n'appellent aucune API externe (réponses simulées) : aucun secret n'est nécessaire pour les tests.
- La clé TMDB éventuellement injectée à la compilation vient des **secrets GitHub**.
- Le badge d'état du pipeline figure dans le README.

## Conséquences

### Positives
- Paquet généré nativement par Tauri, installable avec `apt`.
- Dépendances système gérées par la distribution.
- Chaque fusion produit un paquet testable.

### Négatives et risques
- Le `.deb` cible Debian/Ubuntu. Les autres distributions attendront l'AppImage.
- Node SEA et les éventuels modules natifs doivent rester compatibles : la CI doit les compiler ensemble.
- Les tests de bureau (WebdriverIO + `tauri-driver`) demandent un serveur d'affichage virtuel (Xvfb) dans la CI.

## Validation

Le paquet produit par la CI s'installe sur une machine Ubuntu propre, sans Node.js, et l'application démarre avec la médiathèque de démonstration.
