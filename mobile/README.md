# Mobile — FabLab UNIPOD-UASZ (Capacitor Android & iOS + PWA)

Ce dossier encapsule le build de production React (`../frontend/dist`) en application native **Android** et **iOS** grâce à **Capacitor 7**, tout en bénéficiant du manifeste PWA.

## Prérequis
- Node.js 20+
- Pour Android : Android Studio + SDK Android
- Pour iOS : macOS + Xcode

## Commandes

```bash
npm install

# 1. Construire le frontend React et synchroniser vers Capacitor
npm run sync

# 2. Ajouter la plateforme Android (une seule fois) puis ouvrir Android Studio
npm run android:add
npm run android:open

# 3. Ajouter la plateforme iOS (macOS) puis ouvrir Xcode
npm run ios:add
npm run ios:open
```

> Pensez à définir `VITE_API_URL` dans `frontend/.env.production` vers votre API Render avant d'exécuter `npm run sync`.
