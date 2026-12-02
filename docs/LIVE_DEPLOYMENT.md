# Live deployment — orbiquant.in

Last verified: 2026-12-02

## 1. What actually serves the site

`https://orbiquant.in/` is served by **Firebase Hosting**, not GitHub Pages and not a
GitHub deployment.

| Evidence | Value |
|---|---|
| Response header | `x-fh-requested-host` (Firebase Hosting) |
| Firebase project | `orbiquant-e87d6` |
| `https://orbiquant.in/__/firebase/init.json` | `projectId: orbiquant-e87d6` |
| GitHub Pages | disabled on both repositories |
| GitHub deployments | none on either repository |
| Live frontend bundle | `/assets/index-D419xerl.js`, `/assets/index-BnF_PFnC.css` |
| Live backend | `https://orbiquant-backend.onrender.com` |
| GitHub source | `https://github.com/7897228799/orbiquant-trading` |

The live frontend calls the backend through an absolute URL. Firebase returns the SPA for
`/api/*`, so the backend must be configured through `VITE_API_BASE_URL`; Firebase does not
proxy API requests.

`https://github.com/7897228799/orbiquant-platform` is an unrelated, older Tailwind landing
page (`orbiquant-landing`) and is not the source of `orbiquant.in`.

## 2. Current architecture

```text
https://orbiquant.in
        │
        ├── Firebase Hosting (orbiquant-e87d6) ── frontend/dist
        │
        └── https://orbiquant-backend.onrender.com ── backend/app (FastAPI)
                    │
                    └── PostgreSQL
```

The AWS target replaces both hosts with one App Runner container backed by RDS. See
`deploy/aws/README.md`.

## 3. Source parity

The public pages in this repository have been aligned with the live site:

| Area | Live behaviour | Repository |
|---|---|---|
| Homepage hero | Ends at "trading app." | Same |
| Top strip | Only `ORBIQUANT` and `NO TRADING ON THIS WEBSITE` | Same |
| Footer CIN | Visible, `id="orbiquant-company-cin"` | Same |
| `/forgot-password` | Email reset-link form | Same |
| `/privacy` | Begins with the privacy copy; CIN in footer | Same |
| `/login`, `/register`, `/reset-password` | Auth shell | Same |
| Public marketing routes | Same copy and layout | Same |

The live HTML additionally loads four patch files and contains one hidden separator. Those
effects are now built into the React/CSS source, so a new build does not need the patches.
The preserved copies remain in `deploy/firebase/live-patches/` for history.

Before a deployment, compare the build against the live site route by route. Do not assume
that an untested route is identical.

## 4. Frontend deployment (current)

```powershell
cd frontend
npm ci
npm run build
firebase deploy --only hosting
```

- `frontend/.firebaserc` pins project `orbiquant-e87d6`.
- `frontend/firebase.json` serves `dist` and rewrites the SEO routes.
- `npm run build` runs Vite and then `scripts/build-seo-pages.cjs`.

Rollback: redeploy the previous `dist` from your release archive or Firebase Hosting's
release history.

## 5. Backend deployment (current)

The backend is a FastAPI service. In the current live deployment it runs API-only; the live
frontend is on Firebase.

Render configuration is described by `render.yaml` and `Dockerfile.render`. The container:

1. Builds the React app.
2. Installs Python requirements.
3. Copies `frontend/dist` and `backend/app`.
4. Starts `app.promo_entry:app`.

`promo_entry.py` serves the API and the SPA from one origin. The current Render service can
also run `app.promo_main:app` for API-only mode.

Required production variables are listed in `docs/ENVIRONMENT.md`.

## 6. AWS deployment

The recommended AWS target is:

- One App Runner service built from `Dockerfile.render`.
- Amazon RDS for PostgreSQL.
- Secrets in AWS Secrets Manager.
- `orbiquant.in` mapped to the App Runner custom domain.

Full instructions and the deployment script are in `deploy/aws/README.md`.

Important differences from the current live setup:

- The SPA and API share an origin, so `VITE_API_BASE_URL` is empty.
- `PUBLIC_BASE_URL` must be `https://orbiquant.in`.
- `PROMO_ALLOWED_ORIGINS` and `ALLOWED_ORIGINS` must include the AWS domain and
  `https://orbiquant.in`.
- DNS must point `orbiquant.in` at AWS. Do not switch DNS until the App Runner service and
  certificate are healthy.

## 7. Verification before any deploy

1. Build the repository.
2. Run `python -m compileall -q backend/app backend/tests`.
3. Open every public route directly.
4. Compare against the live site if the change is meant to preserve parity.
5. Check `/api/health` and `/api/public/config` on the target backend.
6. Confirm no secret is present in `dist`.
7. Deploy only after the differences are understood and approved.

## 8. Rules

- A `git push` does not deploy the live site.
- Never deploy just to "sync GitHub".
- Never change DNS during a frontend-only release.
- Keep a copy of the previous `dist` and the previous backend image before deploying.
- Do not delete the Firebase project while it is still serving production traffic.
