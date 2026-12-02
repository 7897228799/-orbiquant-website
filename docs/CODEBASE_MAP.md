# ORBIQUANT — Developer Codebase Map

Generated: 2026-11-23T09:50:33.530Z

## Core architecture

- **Frontend:** React/Vite, `frontend/src`; routes composed from `App.jsx` or routing modules.
- **Backend:** FastAPI, `backend/app`; do not assume that all local routes are deployed to Render.
- **Public hosting:** Firebase, config in `frontend/firebase.json`.
- **Backtest data:** Manually published historical Net P&L is separate from synthetic Replay visuals.
- **Broker integrations:** Four brokers are available as selections; a UI option does **not** prove authenticated API connectivity.

## Frontend file ownership

| Path | Responsibility |
|---|---|
| `frontend/src/AnalyticsConsent.jsx` | Shared component / supporting module |
| `frontend/src/App.jsx` | App root and route composition |
| `frontend/src/account.css` | Styles and presentation |
| `frontend/src/components/Brand.jsx` | Shared component / supporting module |
| `frontend/src/components/BrokerPreference.jsx` | Broker selection and connection interface |
| `frontend/src/components/Hero3D.css` | Cinematic animation / visual assets |
| `frontend/src/components/PerformanceDashboard.jsx` | Shared component / supporting module |
| `frontend/src/components/PrivateMarketExplorer.jsx` | Shared component / supporting module |
| `frontend/src/components/PromoHero.jsx` | Marketing / public pages |
| `frontend/src/components/PromoLanding.jsx` | Marketing / public pages |
| `frontend/src/components/RouteTransition.jsx` | Shared component / supporting module |
| `frontend/src/components/StrategiesPage.jsx` | Shared component / supporting module |
| `frontend/src/components/strategies-page.css` | Styles and presentation |
| `frontend/src/features/brokers/OrbiquantBrokerHub.jsx` | Broker selection and connection interface |
| `frontend/src/features/brokers/orbiquant-broker-hub.css` | Broker selection and connection interface |
| `frontend/src/features/replay/ReplayCandleChart.jsx` | Public illustrative replay UI / historical result display |
| `frontend/src/features/replay/StrategyReplayPage.jsx` | Public illustrative replay UI / historical result display |
| `frontend/src/features/replay/replayCalendar.js` | Public illustrative replay UI / historical result display |
| `frontend/src/features/replay/strategy-replay.css` | Public illustrative replay UI / historical result display |
| `frontend/src/features/replay/strategyReplayData.js` | Public illustrative replay UI / historical result display |
| `frontend/src/features/replay/usePublishedReplayPnl.js` | Public illustrative replay UI / historical result display |
| `frontend/src/main.jsx` | Frontend entrypoint |
| `frontend/src/performance.css` | Styles and presentation |
| `frontend/src/promo.css` | Marketing / public pages |
| `frontend/src/styles.css` | Styles and presentation |

## Backend file inventory

| Path | Responsibility |
|---|---|
| `backend/app/__init__.py` | API / services / data access (inspect symbols inside) |
| `backend/app/angel_live_ws.py` | API / services / data access (inspect symbols inside) |
| `backend/app/angel_session.py` | API / services / data access (inspect symbols inside) |
| `backend/app/broker_connections.py` | API / services / data access (inspect symbols inside) |
| `backend/app/export_opted_in.py` | API / services / data access (inspect symbols inside) |
| `backend/app/leads.py` | API / services / data access (inspect symbols inside) |
| `backend/app/local_broker_market.py` | API / services / data access (inspect symbols inside) |
| `backend/app/orbiquant_broker_registry.py` | API / services / data access (inspect symbols inside) |
| `backend/app/orbiquant_dhan_data_readonly.py` | API / services / data access (inspect symbols inside) |
| `backend/app/payments.py` | API / services / data access (inspect symbols inside) |
| `backend/app/performance.py` | API / services / data access (inspect symbols inside) |
| `backend/app/promo_entry.py` | API / services / data access (inspect symbols inside) |
| `backend/app/promo_main.py` | API / services / data access (inspect symbols inside) |

## Critical flows to test

1. Open site, cinematic bull and responsive navigation.
2. Guest broker auto-select → signup/login → account broker persistence.
3. Pricing and Razorpay; backend strategy limits and plan IDs.
4. Strategies page and public /replay calendar, demo E/X annotations, published Net P&L.
5. Local Admin CSV import, Save, Publish; no secrets or future-day results exposed.
6. All broker/account APIs remain read-only/paper-only until separately authorized.

## Where to change things

- Replay chart/calendar/P&L: `frontend/src/features/replay/` if relocated, otherwise `frontend/src/components/`.
- Broker Hub: `frontend/src/features/brokers/` if relocated, otherwise `frontend/src/components/`.
- Auth or payments: trace route, API client, then backend; never patch only the UI.
- SEO: `frontend/scripts/build-seo-pages.cjs` (when present).

**Generated inventory only:** confirm actual imports and route guards before modifying a component.
