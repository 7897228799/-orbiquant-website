# Live deployment — orbiquant.in

Last verified: 2026-12-02

## Where the live site actually comes from

`https://orbiquant.in/` is served by **Firebase Hosting**, not by GitHub Pages and not by a
GitHub deployment.

| Evidence | Value |
|---|---|
| Response header | `x-fh-requested-host` (Firebase Hosting) |
| Firebase project | `orbiquant-e87d6` |
| `https://orbiquant.in/__/firebase/init.json` | `projectId: orbiquant-e87d6` |
| GitHub Pages | disabled on both repositories (API returns 404) |
| GitHub deployments | none on either repository |
| Live bundle | `/assets/index-D419xerl.js`, `/assets/index-BnF_PFnC.css` |
| Live HTML `last-modified` | 2026-12-02 09:25 UTC |

The canonical source repository for this code family is
**`https://github.com/7897228799/-orbiquant-website`** (branch `main`).
`https://github.com/7897228799/orbiquant-platform` is an unrelated, older Tailwind landing
page (`orbiquant-landing`) and is not the source of `orbiquant.in`.

## Important: live is an older build than this repository

The repository source is newer than the currently hosted build. Deploying `main` as-is would
change the live site. Known differences:

| Area | Live build | This repository |
|---|---|---|
| `/forgot-password` | Legacy email form inside `GuestLayout` | OTP flow (`PasswordRecovery`) |
| `/privacy` | No company/CIN block | Company name + CIN block |
| Homepage hero | "Coming soon." hidden by `orbiquant-label-update.js` | "Coming soon." rendered |
| Top strip | Middle dot hidden by `oq-exact-banner-fix-v3.css` | Middle dot spacer present |
| Footer CIN | Injected by `orbiquant-company-cin.js` | Built into the React footers |

Treat the live build and `main` as **two different releases** until a deliberate deployment is
approved. The frontend refactor does not deploy anything by itself.

## Live-only files

The hosted `index.html` also loads four patch files that are not part of the Vite build:

- `/orbiquant-company-cin.js`
- `/orbiquant-label-update.js`
- `/oq-remove-preview-banner-v1.js`
- `/oq-exact-banner-fix-v3.css`

Copies are stored in `deploy/firebase/live-patches/` for transparency. See the README there.

## How a deployment works

Firebase Hosting serves the `frontend/dist` folder.

```powershell
cd frontend
npm ci
npm run build          # also generates SEO route HTML via scripts/build-seo-pages.cjs
firebase deploy --only hosting
```

`frontend/.firebaserc` pins the default project to `orbiquant-e87d6` and
`frontend/firebase.json` configures the `dist` folder plus route rewrites.

## Safe verification before any deploy

1. Build the repository.
2. Compare the build against the live site route by route.
3. Deploy only after the visual and copy differences are understood and approved.

Never deploy just to "sync GitHub". A push to GitHub does not touch the live site.
