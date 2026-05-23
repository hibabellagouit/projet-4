# Mini-Git — Gestionnaire de dépôts simplifié

Simulation d’un flux Git minimal : authentification par session, dépôts à nom unique, upload de fichiers, historique horodaté et restauration.

## Architecture (frontend + backend séparés)

| Dossier | Rôle | Techno |
|---------|------|--------|
| `backend/` | API REST | Node.js + Express + PostgreSQL |
| `frontend/` | Interface utilisateur | HTML/CSS/JS (nginx) |
| `docker-compose.yml` | Orchestration | db + backend + frontend |

## Démarrage rapide

```bash
cp .env.example .env
docker compose up --build
```

- **Frontend** : http://localhost:8080  
- **Backend (API)** : http://localhost:3000  

## Variables d’environnement

| Variable | Description | Défaut |
|----------|-------------|--------|
| `POSTGRES_USER` | Utilisateur PostgreSQL | `gitmini` |
| `POSTGRES_PASSWORD` | Mot de passe PostgreSQL | `gitmini` |
| `POSTGRES_DB` | Nom de la base | `gitmini` |
| `DATABASE_URL` | URL complète (backend) | voir `.env.example` |
| `SESSION_SECRET` | Secret des sessions Express | `dev-secret-change-me` |
| `API_PORT` | Port du backend | `3000` |
| `API_URL` | URL API pour le frontend (build Docker) | `http://localhost:3000` |

## API backend (extraits)

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion (session cookie) |
| POST | `/api/repos` | Créer un dépôt (nom unique) |
| POST | `/api/repos/:name/upload` | Upload fichier (`multipart`, champ `file`) |
| GET | `/api/repos/:name/history` | Liste des versions |
| POST | `/api/repos/:name/restore/:versionId` | Restaurer une version |

## Tests d’intégration (backend)

Avec PostgreSQL accessible (ex. `docker compose up db -d`) :

```bash
cd backend
npm install
# Windows PowerShell :
$env:DATABASE_URL="postgresql://gitmini:gitmini@localhost:5432/gitmini"
npm test
```

Deux scénarios couverts : login + création de dépôt, puis upload + historique.

## Structure

```
backend/src/
  controllers/   # couche HTTP
  services/      # logique métier
  routes/        # routage
  db/            # PostgreSQL
frontend/public/ # pages et scripts
```
