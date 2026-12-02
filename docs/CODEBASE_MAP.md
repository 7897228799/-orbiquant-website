# ORBIQUANT — Developer Codebase Map

Generated: 2026-11-23T09:50:33.530Z

## Core architecture

- **Frontend:** React/Vite, `frontend/src`; root composition in `app/App.jsx`, route table in `app/AppRoutes.jsx`.
- **Backend:** FastAPI, `backend/app`; deployment entry point `promo_entry.py` can serve the SPA and API together.
- **Public hosting:** Firebase Hosting project `orbiquant-e87d6`, serving `frontend/dist`. See `docs/LIVE_DEPLOYMENT.md`.
- **AWS target:** one App Runner container from `Dockerfile.render` plus RDS PostgreSQL. See `deploy/aws/README.md`.
- **Backtest data:** Manually published historical Net P&L is separate from synthetic Replay visuals.
- **Broker integrations:** Four brokers are available as selections; a UI option does **not** prove authenticated API connectivity.

## Frontend file ownership

| Path | Responsibility |
|---|---|
| `frontend/src/main.jsx` | Frontend entrypoint; mounts `App` and analytics consent |
| `frontend/src/AnalyticsConsent.jsx` | Cookie-consent gate for Google Analytics |
| `frontend/src/app/App.jsx` | Root composition: router, auth provider, intro, transitions |
| `frontend/src/app/AppRoutes.jsx` | Route table and protected-route wrapping |
| `frontend/src/context/AuthContext.jsx` | Session state, refresh and logout provider |
| `frontend/src/lib/api.js` | API base URL, JSON fetch wrapper and WebSocket URL helper |
| `frontend/src/lib/constants.js` | Brokers, indices, company details, plans, strategy limits |
| `frontend/src/components/Brand.jsx` | Logo component |
| `frontend/src/components/BrokerPreference.jsx` | Broker selection helpers, query state and localStorage |
| `frontend/src/components/GuestLayout.jsx` | Shared shell for auth, account and legal pages |
| `frontend/src/components/SplashIntro.jsx` | Cinematic first-load intro |
| `frontend/src/components/PromoHero.jsx` | Homepage hero and `TradingBullStage` |
| `frontend/src/components/PromoLanding.jsx` | Marketing page shell; composes promo sections |
| `frontend/src/components/PerformanceDashboard.jsx` | Performance page with CSV import and equity chart |
| `frontend/src/components/PrivateMarketExplorer.jsx` | Protected market explorer with WebSocket/local feed |
| `frontend/src/components/RouteTransition.jsx` | Scroll restoration and page titles |
| `frontend/src/components/StrategiesPage.jsx` | Public strategy catalogue |
| `frontend/src/features/auth/AuthForm.jsx` | Sign-in and registration form |
| `frontend/src/features/auth/ForgotPasswordPage.jsx` | Email reset-link request page (live parity) |
| `frontend/src/features/auth/ResetPasswordPage.jsx` | Token-based password reset |
| `frontend/src/features/auth/Protected.jsx` | Authentication guard |
| `frontend/src/features/account/AccountPage.jsx` | Signed-in account preferences |
| `frontend/src/features/brokers/BrokersPage.jsx` | Public broker ecosystem preview |
| `frontend/src/features/legal/PrivacyPage.jsx` | Privacy and contact choices |
| `frontend/src/features/promo/usePromoMotion.js` | Reveal, pointer and scroll-progress effects |
| `frontend/src/features/promo/promoData.js` | Public config defaults and subpage copy |
| `frontend/src/features/promo/PromoIcons.jsx` | WhatsApp and Telegram icons |
| `frontend/src/features/promo/ExternalLink.jsx` | External-link button with missing-link handler |
| `frontend/src/features/promo/PromoNavbar.jsx` | Marketing navigation and mobile menu |
| `frontend/src/features/promo/MarketOverview.jsx` | Market watch section and live-feed handling |
| `frontend/src/features/promo/TradingViewTape.jsx` | Index price strip |
| `frontend/src/features/promo/PlansSection.jsx` | Plan grid and checkout actions |
| `frontend/src/features/promo/PlanStrategySelector.jsx` | Strategy selection with per-plan limits |
| `frontend/src/features/promo/FeaturesSection.jsx` | Feature grid |
| `frontend/src/features/promo/BrokerIntegrationPreview.jsx` | Homepage broker cards |
| `frontend/src/features/promo/CommunitySection.jsx` | Community and contact strip |
| `frontend/src/features/promo/SubpageHero.jsx` | Heading block for secondary pages |
| `frontend/src/features/promo/RegistrationBanner.jsx` | Homepage registration CTA |
| `frontend/src/features/promo/AppCtaSection.jsx` | Closing app CTA |
| `frontend/src/features/promo/PromoFooter.jsx` | Marketing footer |
| `frontend/src/features/promo/StoreModal.jsx` | App-store download prompt |
| `frontend/src/features/replay/StrategyReplayPage.jsx` | Public illustrative replay UI / historical result display |
| `frontend/src/features/replay/ReplayCandleChart.jsx` | Public illustrative replay UI / historical result display |
| `frontend/src/features/replay/replayCalendar.js` | Public illustrative replay UI / historical result display |
| `frontend/src/features/replay/strategyReplayData.js` | Public illustrative replay UI / historical result display |
| `frontend/src/features/replay/usePublishedReplayPnl.js` | Public illustrative replay UI / historical result display |
| `frontend/src/styles.css` | Global styles and design tokens |
| `frontend/src/promo.css` | Marketing and public-page styles |
| `frontend/src/account.css` | Auth, account and legal page styles |
| `frontend/src/performance.css` | Performance page styles |
| `frontend/src/components/Hero3D.css` | Cinematic animation / visual assets |
| `frontend/src/components/strategies-page.css` | Strategy catalogue styles |
| `frontend/src/features/replay/strategy-replay.css` | Replay page styles |

## Backend file inventory

| Path | Responsibility |
|---|---|
| `backend/app/__init__.py` | Package marker |
| `backend/app/angel_live_ws.py` | Local Angel One WebSocket bridge |
| `backend/app/angel_session.py` | Angel One local session/token handling |
| `backend/app/broker_connections.py` | Encrypted broker connection storage |
| `backend/app/export_opted_in.py` | Opt-in account export utility |
| `backend/app/leads.py` | Accounts, sessions, preferences, reset-link flow |
| `backend/app/local_broker_market.py` | Read-only local broker market snapshots |
| `backend/app/orbiquant_broker_registry.py` | Broker display metadata and registry |
| `backend/app/orbiquant_dhan_data_readonly.py` | Read-only Dhan data helper |
| `backend/app/payments.py` | Razorpay orders, verification and webhook |
| `backend/app/performance.py` | User-imported trade CSV data |
| `backend/app/promo_entry.py` | Deployment entry point serving SPA plus API |
| `backend/app/promo_main.py` | FastAPI composition, CORS and public endpoints |
| `backend/app/password_reset.py` | Optional email-OTP recovery flow |

## Critical flows to test

1. Open site, cinematic bull and responsive navigation.
2. Guest broker auto-select → signup/login → account broker persistence.
3. Pricing and Razorpay; backend strategy limits and plan IDs.
4. Strategies page and public /replay calendar, demo E/X annotations, published Net P&L.
5. Local Admin CSV import, Save, Publish; no secrets or future-day results exposed.
6. All broker/account APIs remain read-only/paper-only until separately authorized.

## Where to change things

- Routes and page composition: `frontend/src/app/AppRoutes.jsx`.
- Homepage and public marketing sections: `frontend/src/features/promo/`.
- Auth, account and legal pages: `frontend/src/features/auth/`, `frontend/src/features/account/`, `frontend/src/features/legal/`.
- Replay chart/calendar/P&L: `frontend/src/features/replay/`.
- API access and shared values: `frontend/src/lib/api.js`, `frontend/src/lib/constants.js`.
- Auth or payments: trace route, API client, then backend; never patch only the UI.
- SEO: `frontend/scripts/build-seo-pages.cjs` (when present).
- Deployment and live-only patches: `docs/LIVE_DEPLOYMENT.md`, `deploy/firebase/live-patches/`.
- API contract: `docs/API_REFERENCE.md`.
- Environment variables: `docs/ENVIRONMENT.md`.
- AWS deployment: `deploy/aws/README.md`.

**Retired in 2026-12 refactor:** the old monolithic `frontend/src/App.jsx` and the inline components previously inside `PromoLanding.jsx`. Their behavior now lives in the modules above.

**Generated inventory only:** confirm actual imports and route guards before modifying a component.
