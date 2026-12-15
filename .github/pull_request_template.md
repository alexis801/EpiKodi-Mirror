## Issue liée

Closes #

## Ce que change cette PR

-

## Comment tester

```bash
# Frontend
(cd frontend && npm run lint && npm run format:check && npm run build)

# Backend
(cd backend && npm run lint && npm run format:check && npm test && npm run build)
```

## Checklist

- [ ] La branche suit la convention `type/nomCourt` (ex. `feat/libraryScan`)
- [ ] Les commits suivent Conventional Commits
- [ ] Les vérifications pertinentes passent (`frontend/` et/ou `backend/`)
- [ ] Tests ajoutés ou mis à jour si nécessaire
- [ ] Documentation mise à jour si besoin (`docs/`, README, CHANGELOG)
- [ ] Accessibilité vérifiée si l'interface change (navigation clavier, focus visible, contraste)
