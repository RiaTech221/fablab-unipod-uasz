# Guide de Contribution — FabLab UNIPOD-UASZ

## Modèle de branches (GitFlow adapté)

1. **`main`** : Toujours stable, reflète la dernière version validée en production.
2. **`develop`** : Branche principale de développement. Créez vos branches `feature/<nom>` ou `fix/<nom>` depuis `develop`.
3. **`livraison`** : Branche de mise en production connectée à **Vercel** (frontend) et **Render** (backend).

## Flux de travail

```bash
git checkout develop
git checkout -b feature/ma-fonctionnalite
# ... développements et tests ...
git commit -m "feat(frontend): ajout du filtre par niveau"
git push -u origin feature/ma-fonctionnalite
# Ouvrir une Pull Request vers develop
```

Une fois la CI GitHub Actions verte sur `develop`, mergez vers `livraison` pour déployer sur Vercel & Render, puis synchronisez `main`.

## Conventions de commits
- `feat:` nouvelle fonctionnalité
- `fix:` correction de bug
- `docs:` documentation
- `test:` ajout ou mise à jour de tests
- `chore:` CI/CD, Docker, dépendances
