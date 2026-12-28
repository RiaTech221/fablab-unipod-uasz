# FabLab UNIPOD-UASZ — Plateforme E-Learning, Designs & Machines

Plateforme officielle du **FabLab UNIPOD de l'Université Assane Seck de Ziguinchor (UASZ)** conçue aux couleurs institutionnelles **vertes de l'UASZ** (`#0F6B3A`).

Elle réunit en un seul écosystème :
- **Formations en ligne** à moindre coût (Impression 3D, Découpe Laser, Fraiseuse CNC, Électronique, CAO)
- **Boutique de Designs & Générateur MakerCase Express** (SVG, DXF, STL, G-Code)
- **Réservation de machines** & **Gestion du Parc / Maintenance** (inventaire, plans préventifs, carnets, anomalies, rapports)
- **Forum communautaire** d'entraide et **Espaces dédiés** (Apprenant, Formateur/Prestataire, Administrateur)

---

## Architecture Technique

| Module | Dossier | Stack | Hébergement |
| :--- | :--- | :--- | :--- |
| **Frontend Web** | `frontend/` | React 19 · Vite 6 · TypeScript · Charte Verte UASZ · PWA | **Vercel** (branche `livraison`) |
| **Backend API** | `backend/` | Spring Boot 3.4 · Java 21 · Spring Security + JWT · JPA · Flyway · OpenAPI | **Render** via Docker (branche `livraison`) |
| **Base de données** | MySQL 8 | MySQL 8.4 (migrations Flyway `V1__init_schema.sql`) | MySQL managé (prod) / Docker (local) |
| **Application Mobile** | `mobile/` | Capacitor 7 (Android & iOS) + PWA | Build APK/AAB & IPA |
| **CI/CD & Qualité** | `.github/` | GitHub Actions (Tests d'intégration Spring Boot, Vitest, Typecheck, Docker) | GitHub |

---

## Démarrage Rapide

### Option 1 : Docker Compose (recommandé — 1 commande)
```bash
docker compose up --build
```
- Frontend : http://localhost
- Backend API : http://localhost:8080/api/health
- Swagger UI : http://localhost:8080/swagger-ui.html

### Option 2 : En local (développement)
1. **Backend Spring Boot** (voir [backend/README.md](./backend/README.md)) :
   ```bash
   cd backend
   ./mvnw test          # Lancer les tests d'intégration
   ./mvnw spring-boot:run
   ```
2. **Frontend React** (voir [frontend/README.md](./frontend/README.md)) :
   ```bash
   cd frontend
   npm install
   npm test
   npm run dev
   ```
3. **Mobile Capacitor** (voir [mobile/README.md](./mobile/README.md)) :
   ```bash
   cd mobile
   npm install
   npm run sync
   ```

---

## Comptes de Démonstration (Profil `dev` / Seed activé)

Mot de passe commun : **`demo1234`**

| Rôle | Email | Accès |
| :--- | :--- | :--- |
| **Administrateur** | `admin@fablab.com` | Vue globale, KPIs, Utilisateurs, Parc Machines & Maintenance, Modération |
| **Formateur** | `formateur@fablab.com` | Publication cours & designs, Services/Prestations, Revenus |
| **Apprenant** | `apprenant@fablab.com` | Formations débloquées, Téléchargement designs, Réservations |

---

## Stratégie de Branches Git & Déploiement

```text
feature/*  ──►  develop  ──►  livraison (Vercel + Render)  ──►  main (stable)
```

- **`main`** : branche principale toujours stable et à jour avec la production.
- **`develop`** : branche d'intégration continue pour tous les nouveaux développements.
- **`livraison`** : branche connectée au déploiement automatique sur **Vercel** (`frontend/`) et **Render** (`render.yaml` → `backend/Dockerfile`).

Voir [CONTRIBUTING.md](./CONTRIBUTING.md) pour les règles de contribution et de Pull Requests.

---

## Déploiement Production

### 1. Backend sur Render
1. Connectez ce dépôt GitHub à **Render** en sélectionnant la branche **`livraison`** (Render détecte automatiquement `render.yaml`).
2. Configurez les variables d'environnement MySQL :
   - `SPRING_DATASOURCE_URL`
   - `SPRING_DATASOURCE_USERNAME`
   - `SPRING_DATASOURCE_PASSWORD`
   - `CORS_ALLOWED_ORIGINS` (URL de votre frontend Vercel)

### 2. Frontend sur Vercel
1. Importez le dépôt sur **Vercel** avec :
   - **Root Directory** : `frontend`
   - **Production Branch** : `livraison`
2. Ajoutez la variable d'environnement :
   - `VITE_API_URL=https://<votre-service>.onrender.com`
