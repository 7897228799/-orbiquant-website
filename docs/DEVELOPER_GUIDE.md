# Developer guide

This is the practical handbook for changing the Orbiquant website. Read
`docs/ARCHITECTURE.md` first if you need the full runtime picture.

## 1. First day

### Install

- Node.js 22 or newer
- Python 3.12 or newer
- npm (included with Node.js)
- Docker Desktop (only needed to test the production container)

### Start the backend

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt

cd backend
python -m uvicorn app.promo_main:app --reload --port 8000
```

Verify: <http://127.0.0.1:8000/api/health>

### Start the frontend

```powershell
cd frontend
npm ci
npm run dev
```

Verify: <http://127.0.0.1:5173>

Vite proxies `/api` to `http://127.0.0.1:8000`. The frontend works without an env file in
development.

### Useful first checks

```powershell
cd frontend
npm run build

cd ..
python -m compileall -q backend/app backend/tests
```

## 2. Find the right file

| Area | Files |
|---|---|
| Root composition | `frontend/src/app/App.jsx` |
| Routes | `frontend/src/app/AppRoutes.jsx` |
| Homepage hero | `frontend/src/components/PromoHero.jsx` |
| Marketing shell | `frontend/src/components/PromoLanding.jsx` |
| Navigation | `frontend/src/features/promo/PromoNavbar.jsx` |
| Footer | `frontend/src/features/promo/PromoFooter.jsx` |
| Marketing sections | `frontend/src/features/promo/*.jsx` |
| Replay | `frontend/src/features/replay/` |
| Auth pages | `frontend/src/features/auth/` |
| Account page | `frontend/src/features/account/AccountPage.jsx` |
| Brokers page | `frontend/src/features/brokers/BrokersPage.jsx` |
| Privacy page | `frontend/src/features/legal/PrivacyPage.jsx` |
| API client | `frontend/src/lib/api.js` |
| Shared constants | `frontend/src/lib/constants.js` |
| Global styles | `frontend/src/styles.css` |
| Marketing styles | `frontend/src/promo.css` |
| Account/auth styles | `frontend/src/account.css` |
| Backend composition | `backend/app/promo_main.py` |
| Accounts and sessions | `backend/app/leads.py` |
| Password reset | `backend/app/password_reset.py` |
| Payments | `backend/app/payments.py` |
| Performance import | `backend/app/performance.py` |
| Broker connections | `backend/app/broker_connections.py` |
| Deployment | `deploy/aws/`, `docs/LIVE_DEPLOYMENT.md` |

## 3. Common changes

### Change homepage copy

1. Hero heading and intro: `frontend/src/components/PromoHero.jsx`.
2. Section headings and cards: the relevant file in `frontend/src/features/promo/`.
3. Subpage headings: `frontend/src/features/promo/promoData.js`.
4. Run `npm run build` and check `/`.

Do not edit `frontend/dist`; it is generated.

### Change navigation or footer

- Top strip and page composition: `frontend/src/components/PromoLanding.jsx`.
- Menu links and mobile toggle: `frontend/src/features/promo/PromoNavbar.jsx`.
- Footer links and CIN: `frontend/src/features/promo/PromoFooter.jsx`.

Keep the footer CIN element with `id="orbiquant-company-cin"`.

### Add a public page

1. Create the page under the right feature folder, for example
   `frontend/src/features/legal/TermsPage.jsx`.
2. Add the route in `frontend/src/app/AppRoutes.jsx`.
3. If the page needs its own SEO HTML file, update
   `frontend/scripts/build-seo-pages.cjs`.
4. If Firebase Hosting serves it, add a rewrite in `frontend/firebase.json`.
5. Add the URL to `frontend/public/sitemap.xml` when it should be indexed.
6. Build and open the route directly, not only through client-side navigation.

### Change plans, prices or strategy limits

The values exist in more than one place on purpose:

- Display copy: `frontend/src/lib/constants.js` (`PLANS`, `PLAN_STRATEGIES`).
- Plan cards: `frontend/src/features/promo/PlansSection.jsx`.
- Strategy selection limits: `frontend/src/features/promo/PlanStrategySelector.jsx`.
- Server-side prices: `backend/app/payments.py` (`PLANS`).
- Broker names accepted by payment: `backend/app/payments.py` (`BROKERS`).

Change the frontend and backend together, then test checkout in a non-production
environment.

### Change contact details or social links

- Company name, CIN, support phone and email: `frontend/src/lib/constants.js`.
- WhatsApp, Telegram and Play Store fallbacks: `backend/app/promo_main.py`
  (`/api/public/config`) and the backend environment variables.
- Footer rendering: `frontend/src/features/promo/PromoFooter.jsx`.
- Community section: `frontend/src/features/promo/CommunitySection.jsx`.

The public config endpoint validates that links use approved HTTPS hosts.

### Change login, registration or account behaviour

Frontend:

- `frontend/src/features/auth/AuthForm.jsx`
- `frontend/src/features/auth/Protected.jsx`
- `frontend/src/features/account/AccountPage.jsx`
- `frontend/src/context/AuthContext.jsx`

Backend:

- `backend/app/leads.py` for register, login, session, contact preference, broker
  interests and account deletion.
- `backend/app/broker_connections.py` for saved broker connections.

Never log or return passwords, session cookies or broker secrets.

### Change password recovery

The public page matches the live site:

- `frontend/src/features/auth/ForgotPasswordPage.jsx` sends a reset link through
  `POST /api/auth/password/forgot`.
- `frontend/src/features/auth/ResetPasswordPage.jsx` reads `?token=` and calls
  `POST /api/auth/password/reset`.
- Backend implementation: `backend/app/leads.py` plus the email sender configuration.

`backend/app/password_reset.py` also provides an optional email-OTP flow. It is not linked
from the public page. If you switch to it, update the frontend and document the change.

### Change the broker list

- Public list and form options: `frontend/src/lib/constants.js` (`BROKERS`).
- Broker connection API: `backend/app/broker_connections.py` (`SUPPORTED_BROKERS`).
- Registry and display metadata: `backend/app/orbiquant_broker_registry.py`.

Adding a name to the UI does not create a working integration. Test the backend path.

### Change market data

- Public widget: `frontend/src/features/promo/MarketOverview.jsx`.
- Public feed endpoint: `backend/app/promo_main.py` (`/api/public/markets`).
- Local/private market explorer: `frontend/src/components/PrivateMarketExplorer.jsx`,
  `backend/app/local_broker_market.py`, `backend/app/angel_live_ws.py`.

Never fabricate a live quote. If the feed is not configured or stale, the correct state is
`unavailable`.

### Change the API host

Production builds read `frontend/.env.production`:

```dotenv
VITE_API_BASE_URL=https://your-api.example.com
```

Rules:

- No trailing slash is required; it is removed automatically.
- An empty value makes requests relative, which only works when the SPA and API share an
  origin.
- After changing the value, rebuild the frontend. Vite inlines environment variables at
  build time.

The API must allow the website origin through `PROMO_ALLOWED_ORIGINS` and
`ALLOWED_ORIGINS`.

### Change styling

- Design tokens and global rules: `frontend/src/styles.css`.
- Marketing pages: `frontend/src/promo.css`.
- Auth, account and legal pages: `frontend/src/account.css`.
- Performance and market explorer: `frontend/src/performance.css`.
- Replay: `frontend/src/features/replay/strategy-replay.css`.
- Strategy catalogue: `frontend/src/components/strategies-page.css`.
- Hero animation: `frontend/src/components/Hero3D.css`.

Keep class names stable unless you update every usage. The live CSS is part of the visual
contract.

## 4. Testing checklist

Run before every commit:

```powershell
cd frontend
npm run build

cd ..
python -m compileall -q backend/app backend/tests
git diff --check
```

Run before a release:

1. Open `/`, `/market-watch`, `/features`, `/brokers`, `/plans`, `/community`,
   `/strategies`, `/replay`, `/login`, `/register`, `/forgot-password`,
   `/reset-password`, `/privacy`, `/account`, `/performance`, `/markets`.
2. Test registration, login, logout, account update and account deletion.
3. Test the forgot-password link flow with a real test mailbox when email is configured.
4. Test plan selection and checkout only with test credentials.
5. Confirm protected routes redirect to login when signed out.
6. Confirm mobile layout at 390 px width.
7. Confirm no secret appears in the browser network tab or the build output.
8. Compare the build against the live site if the change is meant to preserve parity.

Backend tests:

```powershell
python backend/tests/test_password_reset_release.py
python backend/tests/test_orbiquant_broker_registry.py
python backend/tests/test_motilal_market.py
```

Some tests need local broker credentials and are skipped or fail without them. Read the
test before assuming a failure is a regression.

## 5. Git workflow

```powershell
git switch -c feature/short-description
# make changes
git add -A
git commit -m "Describe the change"
git push -u origin feature/short-description
```

Open a pull request into `main`. Keep unrelated changes out of the same pull request.

Do not commit:

- `.env` files or credentials
- `node_modules`, `dist`, `__pycache__`
- SQLite databases
- broker tokens
- customer exports
- private reports

## 6. Deployment

### AWS

Follow `deploy/aws/README.md`. The recommended target is one App Runner service built from
`Dockerfile.render`, backed by Amazon RDS PostgreSQL.

### Firebase and Render

Follow `docs/LIVE_DEPLOYMENT.md`. A GitHub push does not deploy either service.

## 7. Troubleshooting

| Symptom | Check |
|---|---|
| Frontend shows "Server unavailable" | Backend is running and `VITE_API_BASE_URL` points to it |
| Browser blocks API calls | `PROMO_ALLOWED_ORIGINS` includes the exact website origin |
| Direct route returns 404 | Firebase rewrite or SPA fallback is missing |
| Login succeeds but `/account` redirects | Cookie domain, `secure` flag and HTTPS |
| Password email not sent | `RESEND_API_KEY` and `PASSWORD_RESET_FROM` are set |
| Database error on startup | `DATABASE_URL` is set and reachable; use PostgreSQL in production |
| Market widget shows unavailable | Feed is not authorised, not configured or stale |
| Razorpay checkout fails | Keys, plan amount and allowed origin |
| Build calls the wrong API | Rebuild after changing `.env.production` |

## 8. Definition of done

A change is complete when:

- The code builds.
- The affected routes work directly and through navigation.
- The backend contract still matches the frontend.
- No secret or private data is added.
- The change is documented if it affects deployment or configuration.
- The pull request explains what changed and how it was tested.
