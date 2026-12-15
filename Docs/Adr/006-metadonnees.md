# ADR 006 — Reconnaissance et métadonnées des médias

- **Statut :** Accepted
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Les fichiers trouvés doivent être présentés avec des informations lisibles : titre, année, résumé, affiche, fond, casting, genres, durée, saisons, épisodes, artistes, albums et pochettes.

Les noms de fichiers sont souvent mal formatés et les tags incomplets. Le produit doit rester consultable hors connexion et quand une API externe ne répond pas. Les API externes doivent être utilisées selon leurs conditions, avec l'attribution demandée.

## Options envisagées

1. **Informations locales uniquement** : nom de fichier et tags.
2. **Services externes uniquement** : dépendance totale au réseau.
3. **Approche combinée** : reconnaissance locale, enrichissement externe, cache local et correction manuelle.

## Décision

Adopter l'**approche combinée**.

### Reconnaissance locale
- **Films** : titre et année extraits du nom, après retrait des informations techniques (`1080p`, `x264`, `BluRay`…).
- **Séries** : formats `S01E02`, `s1e2`, `1x02`, épisodes doubles, et déduction depuis l'arborescence (`Série/Saison 1/…`).
- **Musique** : tags lus avec `music-metadata`, avec le nom de fichier en secours.

### Enrichissement
| Contenu | Service | Règles |
|---|---|---|
| Films, séries | **TMDB** | Clé d'API jamais versionnée ; attribution TMDB affichée dans l'application |
| Artistes, albums | **MusicBrainz** | Maximum 1 requête par seconde ; `User-Agent` identifiant l'application et un contact |
| Pochettes d'albums | **Cover Art Archive** | Images récupérées à partir de l'identifiant MusicBrainz de l'album |

La clé TMDB est injectée au moment du build depuis les secrets GitHub, ou saisie par l'utilisateur dans les réglages (et stockée dans le trousseau, ADR-008). Elle n'apparaît jamais dans le dépôt.

### Cache et hors connexion
- Les métadonnées sont enregistrées en base et les images dans le répertoire de cache de l'utilisateur.
- Un média déjà enrichi ne déclenche plus d'appel externe.
- En cas d'échec réseau (timeout, erreur, quota), le média reste affiché avec ses informations locales et l'enrichissement est retenté plus tard.

### Correction manuelle
L'utilisateur peut lancer une recherche manuelle, voir plusieurs résultats et choisir le bon. Le choix est conservé et n'est pas écrasé par un rescan.

## Conséquences

### Positives
- Médiathèque riche, consultable hors connexion.
- Erreurs de reconnaissance corrigeables par l'utilisateur.
- Tests possibles sans réseau grâce aux réponses simulées (mocks) des API.

### Négatives et risques
- Quotas et conditions d'utilisation à respecter, en particulier le rythme de MusicBrainz.
- La reconnaissance automatique peut se tromper : elle doit être couverte par un jeu de cas difficiles.
- Les images et textes récupérés restent soumis aux licences de leurs fournisseurs.

## Validation

- Tests unitaires de reconnaissance sur un jeu de noms de fichiers difficiles.
- Tests d'enrichissement avec réponses simulées, sans connexion.
- Démonstration : un film, une série de plusieurs épisodes, un album, puis la correction d'une reconnaissance erronée.
