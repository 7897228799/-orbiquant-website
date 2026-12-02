# Orbiquant Trading

Production source for the Orbiquant public website: **https://orbiquant.in**

This repository contains the complete frontend and backend used by the live site. It is
organised so a new developer can find the right file quickly, run the project locally, and
deploy the same build to AWS or Firebase/Render.

| Item | Value |
|---|---|
| Website | https://orbiquant.in |
| Frontend | React 19 + Vite 7 |
| Backend | FastAPI + SQLAlchemy 2 |
| Production database | PostgreSQL (SQLite locally) |
| Current frontend host | Firebase Hosting, project `orbiquant-e87d6` |
| Current backend host | Render, `https://orbiquant-backend.onrender.com` |
| AWS target | Single container on AWS App Runner + Amazon RDS (see `deploy/aws/`) |
| GitHub | https://github.com/7897228799/orbiquant-trading |

## 1. How the live site is put together

```text
Browser
  │
  ├── HTML / CSS / JS ───── Firebase Hosting (orbiquant-e87d6) ── frontend/dist
  │
  └── fetch / WebSocket ─── Render web service ──────────────── backend/app (FastAPI)
                                  │
                                  └── PostgreSQL (persistent accounts, sessions, trades)
```

- Firebase Hosting serves only the built SPA. It does **not** proxy `/api`.
- The frontend therefore calls the backend through `VITE_API_BASE_URL`.
  Production builds use `https://orbiquant-backend.onrender.com`, configured in
  `frontend/.env.production`.
- GitHub is source control only. A `git push` does not deploy either service.
- The AWS plan packages the same frontend and backend into one container, so the API is
  same-origin and the website behaves exactly like the current live site.

Read `docs/ARCHITECTURE.md` for the full runtime map and `docs/LIVE_DEPLOYMENT.md` for
the verified live configuration.

## 2. Repository layout

```text
frontend/
  src/
    app/          Root composition and route table
    components/   Shared UI (hero, layout, dashboard, market explorer)
    context/      Auth provider
    features/
      account/    Signed-in account page
      auth/       Login, register, forgot/reset password
      brokers/    Public broker preview
      legal/      Privacy page
      promo/      Homepage and marketing sections
      replay/     Strategy replay, calendar and charts
    lib/          API client, shared constants
    assets/       Logo and bull artwork
    styles.css    Global design tokens and base styles
    promo.css     Marketing pages
    account.css   Auth, account and legal pages
    performance.css
  public/         Static files copied into the build
  scripts/        SEO route HTML generator
  firebase.json   Firebase Hosting configuration
  .env.production Public backend URL used by production builds

backend/
  app/            FastAPI application, routers, models and integrations
  tests/          Backend tests
  requirements.txt

deploy/
  aws/            AWS deployment guide and scripts
  firebase/       Notes and preserved live-only patch files

docs/             Architecture, API, environment and developer guides
```

## 3. Run locally

Requirements: Node.js 22+, Python 3.12+, npm, and (optionally) Docker.

### Backend

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt

cd backend
python -m uvicorn app.promo_main:app --reload --port 8000
```

Health check: <http://127.0.0.1:8000/api/health>

Local data is written to `backend/data/promo_leads.sqlite3`. Never commit that folder.

### Frontend

```powershell
cd frontend
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>. Vite proxies `/api` to `http://127.0.0.1:8000`, so no
environment file is needed for local development.

### One-command Windows launcher

`START_ORBIQUANT.py` starts both services using the existing VS Code tasks. See
`START_HERE_HINDI.md` for the Hindi walkthrough.

## 4. Build and verify

```powershell
# Frontend production build (also writes SEO route HTML)
cd frontend
npm ci
npm run build

# Backend syntax check
cd ..
python -m compileall -q backend/app backend/tests
```

The build output is `frontend/dist`. It is the exact folder deployed by Firebase Hosting
and copied into the AWS container.

Before any deployment, compare the build against the live site route by route. The
comparison tooling and the current known differences are documented in
`docs/LIVE_DEPLOYMENT.md`.

## 5. Where to change things

| I want to change… | Start here |
|---|---|
| Homepage hero copy or bull artwork | `frontend/src/components/PromoHero.jsx` |
| Navigation, top strip, footer | `frontend/src/components/PromoLanding.jsx`, `frontend/src/features/promo/PromoNavbar.jsx`, `PromoFooter.jsx` |
| Public marketing sections | `frontend/src/features/promo/` |
| Plans, prices, strategy limits | `frontend/src/lib/constants.js`, `features/promo/PlansSection.jsx`, `backend/app/payments.py` |
| Add or rename a page | `frontend/src/app/AppRoutes.jsx`, then `frontend/scripts/build-seo-pages.cjs` and `frontend/firebase.json` |
| Login, registration, account | `frontend/src/features/auth/`, `features/account/`, `backend/app/leads.py` |
| Forgot/reset password | `features/auth/ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`, `backend/app/password_reset.py` |
| Broker list or broker connections | `frontend/src/lib/constants.js`, `backend/app/broker_connections.py` |
| Market-watch data | `features/promo/MarketOverview.jsx`, `backend/app/promo_main.py` |
| API base URL | `frontend/.env.production`, `frontend/src/lib/api.js` |
| Deployment | `deploy/aws/`, `docs/LIVE_DEPLOYMENT.md` |

The detailed, task-by-task version of this table is in `docs/DEVELOPER_GUIDE.md`.

## 6. Deploy

### Current live stack

Frontend:

```powershell
cd frontend
npm ci
npm run build
firebase deploy --only hosting
```

Backend: deploy `backend/` with `Dockerfile.render`, or follow the current Render service
configuration. See `docs/LIVE_DEPLOYMENT.md`.

### AWS

`deploy/aws/README.md` contains the complete App Runner + RDS deployment procedure. The
short version:

```powershell
# 1. Configure AWS CLI
aws configure

# 2. Build and push the all-in-one image
./deploy/aws/deploy.ps1 -Region ap-south-1

# 3. Map orbiquant.in to the App Runner service
```

The container builds the React app, copies `frontend/dist`, and starts
`app.promo_entry:app`, which serves the SPA and `/api` from one origin.

## 7. Documentation

| Document | Purpose |
|---|---|
| `docs/ARCHITECTURE.md` | Runtime architecture, modules, routes and data flow |
| `docs/DEVELOPER_GUIDE.md` | New-developer onboarding and common change recipes |
| `docs/API_REFERENCE.md` | Every backend endpoint and its purpose |
| `docs/ENVIRONMENT.md` | Frontend/backend environment variables and secrets |
| `docs/LIVE_DEPLOYMENT.md` | Verified live hosting, build and deployment details |
| `docs/CODEBASE_MAP.md` | File-by-file ownership map |
| `docs/DEVELOPER_HANDOFF.md` | Short operational handoff and product invariants |
| `deploy/aws/README.md` | AWS architecture and step-by-step deployment |
| `deploy/firebase/live-patches/` | Patch files still served by the current Firebase build |

## 8. Security and data rules

- Never commit `.env`, broker tokens, API keys, private databases or customer data.
- Real orders are disabled. The website is promotional and paper-only.
- Market data is display-only and requires an authorised feed.
- Payment and broker features must be verified against the deployed configuration before
  claiming they are live.
- Do not put secrets in `frontend/.env.production`; it is a public build file.

## 9. Ownership

ORBIQUANT FINTECH PRIVATE LIMITED
CIN: U62013MP2026PTC088579
Support: support@orbiquant.in
