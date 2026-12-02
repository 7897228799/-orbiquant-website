# Orbiquant architecture

Last verified: 2026-12-02

## 1. System context

```text
                         https://orbiquant.in
                                 │
                    ┌────────────▼────────────┐
                    │ Firebase Hosting        │
                    │ project orbiquant-e87d6 │
                    │ serves frontend/dist    │
                    └────────────┬────────────┘
                                 │ HTTPS (absolute API URL)
                    ┌────────────▼────────────┐
                    │ FastAPI web service     │
                    │ Render today            │
                    │ AWS App Runner target   │
                    └────────────┬────────────┘
                                 │ SQL
                    ┌────────────▼────────────┐
                    │ PostgreSQL              │
                    │ accounts, sessions,     │
                    │ trades, payments        │
                    └─────────────────────────┘
```

The React app is a static single-page application. The FastAPI app exposes JSON endpoints
under `/api`. In the current live deployment the two run on different origins, so the
frontend uses the absolute base URL from `VITE_API_BASE_URL` and the backend allows the
website origin through CORS.

The AWS target uses one container for both layers. `app.promo_entry:app` mounts the built
SPA at `/` and keeps `/api` on the same origin, which removes CORS and API-base
configuration from the deployment.

## 2. Frontend architecture

### Layers

| Layer | Location | Responsibility |
|---|---|---|
| Entry point | `src/main.jsx` | Mounts React, `App` and analytics consent |
| Composition | `src/app/App.jsx` | Router, auth provider, intro, route transitions |
| Routing | `src/app/AppRoutes.jsx` | All public and protected routes |
| Feature modules | `src/features/*` | Page-level features grouped by domain |
| Shared components | `src/components/*` | Hero, layout, dashboards, market explorer |
| Context | `src/context/AuthContext.jsx` | Session state, refresh and logout |
| Shared library | `src/lib/api.js` | API base URL, fetch wrapper, WebSocket URL |
| Shared values | `src/lib/constants.js` | Brokers, indices, company, plans, strategies |
| Styling | `src/*.css` | Global, marketing, account and performance styles |

### Route map

| Route | Component | Access |
|---|---|---|
| `/` | `PromoLanding` (home) | Public |
| `/market-watch` | `PromoLanding` (`page="market"`) | Public |
| `/features` | `PromoLanding` (`page="features"`) | Public |
| `/plans` | `PromoLanding` (`page="plans"`) | Public |
| `/community` | `PromoLanding` (`page="community"`) | Public |
| `/strategies` | `PromoLanding` (`page="strategies"`) | Public |
| `/replay` | `PromoLanding` (`page="replay"`) | Public |
| `/login` | `features/auth/AuthForm` | Public |
| `/register` | `features/auth/AuthForm` | Public |
| `/forgot-password` | `features/auth/ForgotPasswordPage` | Public |
| `/reset-password` | `features/auth/ResetPasswordPage` | Public (needs `?token=`) |
| `/account` | `features/account/AccountPage` | Protected |
| `/performance` | `components/PerformanceDashboard` | Protected |
| `/markets` | `components/PrivateMarketExplorer` | Protected |
| `/brokers` | `features/brokers/BrokersPage` | Public |
| `/privacy` | `features/legal/PrivacyPage` | Public |
| `*` | Redirect to `/` | Public |

### Marketing composition

`components/PromoLanding.jsx` is the shell for the homepage and every marketing subpage.
It owns the shared top strip, navigation, footer, configuration fetch and Razorpay
checkout state. The sections themselves live in `features/promo/`:

- `PromoHero` and `TradingViewTape`
- `MarketOverview`
- `FeaturesSection`
- `BrokerIntegrationPreview`
- `PlansSection` and `PlanStrategySelector`
- `CommunitySection`
- `RegistrationBanner`
- `AppCtaSection`
- `StoreModal`
- `SubpageHero`

`features/replay/` contains the public strategy replay UI, calendar, candle chart and
published P&L hook.

### API access rules

All HTTP calls must go through one of:

```js
import { api, apiUrl, wsUrl } from '../lib/api';

await api('/api/auth/me');                     // JSON + cookies + error handling
await fetch(apiUrl('/api/public/markets'));    // absolute URL, custom fetch options
new WebSocket(wsUrl('/api/local/angel/stream'));
```

`API_BASE` is `VITE_API_BASE_URL` with trailing slashes removed. When the variable is
empty, requests stay relative so Vite's development proxy handles `/api`.

Do not hardcode `http://localhost:8000` or `https://orbiquant-backend.onrender.com` in a
component. Change `.env.production` or the deployment environment instead.

## 3. Backend architecture

### Entry points

| File | Purpose |
|---|---|
| `backend/app/promo_main.py` | FastAPI app, CORS, public endpoints, router composition |
| `backend/app/promo_entry.py` | Deployment entry point that also serves `frontend/dist` |
| `Dockerfile.render` | Builds frontend and backend into one image |

`promo_entry.py` extends `StaticFiles` so unknown non-API paths fall back to
`index.html`, which keeps client-side routes working. API paths that do not exist return
JSON 404 instead of the SPA.

### Routers

| Module | Prefix | Responsibility |
|---|---|---|
| `leads.py` | `/api/auth` | Registration, login, session, account preferences, legacy reset link |
| `password_reset.py` | `/api/auth/password` | OTP-based recovery (available; the public page uses the reset-link flow) |
| `performance.py` | `/api/performance` | User-imported, unverified trade CSV data |
| `payments.py` | `/api/payments` | Razorpay order, verification, history and webhook |
| `broker_connections.py` | `/api/brokers` | Encrypted broker preference storage |
| `local_broker_market.py` | `/api/local` | Read-only local broker market snapshots |
| `angel_live_ws.py` | `/api/local/angel` | Local Angel One WebSocket bridge |
| `promo_main.py` | `/api` | Health, public config, public market feed, API 404 fallback |

### Request lifecycle

1. The browser calls an endpoint through `lib/api.js` with `credentials: 'include'`.
2. FastAPI resolves the session cookie `orbiquant_promo_session`.
3. `leads.py` hashes the cookie value and looks it up in `promo_login_sessions`.
4. Protected routes use `current_user`; missing or expired sessions return 401.
5. State-changing account routes call `check_origin` and a lightweight throttle.
6. Responses are JSON. SQLAlchemy sessions are closed by the `get_db` dependency.

Sessions are HTTP-only cookies, `secure` in production, `samesite=lax`, valid for seven
days. Passwords are hashed with Argon2. Session and reset tokens are stored only as
digests.

### Data model

| Table | Contents |
|---|---|
| `promo_users` | Name, email, phone, password hash, contact opt-in, broker interests |
| `promo_login_sessions` | Hashed session tokens and expiry |
| `promo_password_reset_tokens` | Hashed reset-link tokens and expiry |
| `promo_password_reset_codes` | Hashed OTP codes for the optional OTP flow |
| `promo_imported_trades` | User-supplied, unverified net P&L rows |
| `promo_payment_records` | Razorpay order and payment state |
| `user_broker_connections` | Encrypted broker connection metadata |

Tables are created on startup and small additive migrations run automatically. There is no
general migration framework, so schema changes must be backwards compatible.

## 4. Configuration boundaries

| Concern | Frontend | Backend |
|---|---|---|
| API origin | `VITE_API_BASE_URL` | n/a |
| Allowed browser origins | n/a | `PROMO_ALLOWED_ORIGINS`, `ALLOWED_ORIGINS` |
| Public links | Fetched from `/api/public/config` | `ORBIQUANT_*_URL` variables |
| Database | n/a | `DATABASE_URL` |
| Sessions | Cookie set by backend | `JWT_SECRET` |
| Email reset | n/a | `RESEND_API_KEY`, `PASSWORD_RESET_FROM` |
| Payments | Razorpay Checkout script | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |

See `docs/ENVIRONMENT.md` for the complete list.

## 5. Deployment topologies

### Current live

- Frontend: Firebase Hosting, project `orbiquant-e87d6`, folder `frontend/dist`.
- Backend: Render web service at `https://orbiquant-backend.onrender.com`.
- Database: persistent PostgreSQL.
- The frontend calls the backend across origins.

### AWS target

- One container image: `Dockerfile.render`.
- AWS App Runner runs `app.promo_entry:app` and serves the SPA plus `/api`.
- Amazon RDS for PostgreSQL.
- Secrets in AWS Secrets Manager or App Runner environment variables.
- Custom domain `orbiquant.in` mapped to the service.
- Same website, same routes, same API; only hosting changes.

## 6. Product invariants

These are not style preferences. Changing them changes the product:

- Trading remains paper-only; no real order placement.
- Broker credentials and tokens never enter the browser or the repository.
- Market values are shown only from an authorised feed; otherwise show unavailable.
- Replay markers are demo/illustrative and must not be presented as real executions.
- Public historical P&L comes only from operator-published records.
- The company CIN and contact details stay visible in the footer.
- The four strategy names remain ThetaShield, TrendArmor, Decaymax and SleepTight.
- The four broker names remain Zerodha, Angel One, Dhan and Kotak Neo.

## 7. Live visual parity

The current source reproduces the live pages:

- Homepage hero ends at "trading app." with no visible "Coming soon." line.
- The top strip shows only `ORBIQUANT` and `NO TRADING ON THIS WEBSITE`.
- `/forgot-password` uses the email reset-link form.
- `/privacy` starts directly with the privacy copy; the CIN appears in the footer.
- The footer CIN uses `id="orbiquant-company-cin"`.

The historical Firebase patch files are preserved in
`deploy/firebase/live-patches/`, but their effects are now part of the React source. A new
build does not need them.
