# ADR 009 — Format du thème

- **Statut :** Accepted
- **Date :** 2026-11-17
- **Décideurs :** Équipe projet

## Contexte

Le thème par défaut doit être décrit dans un format documenté, indépendant du code de l'interface. Il doit respecter les exigences d'accessibilité : contraste d'au moins 4,5:1 pour le texte courant, tailles de texte lisibles à 3 mètres, focus très visible. Un second thème interchangeable à chaud est un bonus.

## Options envisagées

1. **Styles écrits directement dans les composants React** : le thème n'est pas séparé du code.
2. **Feuille CSS par thème** : séparée du code, mais sans structure ni validation.
3. **Fichier JSON de variables de design, converti en variables CSS** : format structuré, validable et documentable.

## Décision

Décrire chaque thème dans un **fichier JSON** validé par un **JSON Schema**, puis l'appliquer sous forme de **variables CSS** sur la racine du document.

```json
{
  "name": "Défaut",
  "version": "1.0.0",
  "colors": { "background": "#101418", "text": "#F2F4F7", "accent": "#4EA1FF", "focus": "#FFD24D" },
  "typography": { "fontFamily": "…", "baseSize": "28px", "scale": 1.25 },
  "spacing": { "unit": "8px" },
  "focus": { "outlineWidth": "4px", "scale": 1.08 }
}
```

- Les composants n'utilisent que des variables CSS (`var(--color-text)`…), jamais de valeur écrite en dur.
- Au chargement, le schéma est vérifié et les contrastes du thème sont contrôlés automatiquement.
- Changer de thème revient à remplacer les variables CSS, sans recharger l'application.

## Conséquences

### Positives
- Thème indépendant du code et documenté par son schéma.
- Contrôle automatique des contrastes.
- Second thème possible sans modifier les composants.

### Négatives et risques
- Discipline nécessaire : aucune couleur ni taille écrite en dur dans les composants.
- Le format doit couvrir tous les besoins de l'interface ; ses évolutions sont versionnées.

## Validation

Le thème par défaut est chargé depuis son fichier JSON. Un thème invalide est refusé avec un message explicite. Les contrastes du thème par défaut passent le contrôle automatique.
