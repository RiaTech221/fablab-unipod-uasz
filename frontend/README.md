# Frontend — FabLab UNIPOD-UASZ (React + Vite + TypeScript)

Interface web responsive et PWA aux couleurs institutionnelles **vertes de l'Université Assane Seck de Ziguinchor (`#0F6B3A`)**.

## Commandes utiles

```bash
npm install
npm run dev        # Serveur local http://localhost:5173 (proxy /api -> :8080)
npm test           # Tests Vitest + Testing Library
npm run typecheck  # Vérification TypeScript stricte
npm run build      # Build de production dans dist/
```

## Déploiement Vercel
- Root Directory : `frontend`
- Build Command : `npm run build`
- Output Directory : `dist`
- Variable d'environnement : `VITE_API_URL=https://<votre-backend>.onrender.com`
