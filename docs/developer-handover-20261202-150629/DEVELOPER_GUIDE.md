# ORBIQUANT FINTECH - DEVELOPER GUIDE

## Production

Website: https://orbiquant.in
Firebase project: orbiquant-e87d6
Frontend: React / Vite
Backend: Python / FastAPI
Backend hosting: Render
Database: PostgreSQL

## Frontend Modules

- frontend/src/App.jsx
  Application routes and main integration.

- frontend/src/components/PromoLanding.jsx
  Public landing page, navigation and promotional UI.

- frontend/src/components/StrategiesPage.jsx
  Public strategy information.

- frontend/src/components/StrategyReplayPage.jsx
  Historical replay, date selection and PnL display,
  if present in this source version.

- frontend/src/promo.css
  Landing-page styling.

- frontend/src/account.css
  Account-related styling.

- frontend/src/AnalyticsConsent.jsx
  Analytics consent integration.

- frontend/public/
  Static website assets and published data.

## Backend Modules

- backend/app/promo_main.py
  Backend entrypoint candidate; verify before startup.

- backend/app/leads.py
  Lead management.

- backend/app/password_reset.py
  Password recovery.

- backend/app/broker_connections.py
  Broker connectivity.

- backend/app/orbiquant_broker_registry.py
  Broker registry.

- backend/migrations/
  Database migrations.

- backend/tests/
  Backend tests.

## Admin and Research

- tools/OrbiquantDailyPnL/
  Manual historical PnL administration.

- ORBIQUANT_MANUAL_PNL_ADMIN.cmd
  Existing local admin launcher.

- frontend/public/data/orbiquant-daily-pnl.json
  Published PnL records, where present.

Never publish private databases, credentials,
proprietary research or strategy secrets.

## Strategy Names

- TrendArmor
- ThetaShield
- DecayMax
- SleepTight

Keep execution logic separate from public strategy UI.
Verify actual implementation paths before refactoring.

## Frontend Local Setup

cd frontend
npm ci
npm run dev

## Frontend Build

cd frontend
npm run build

Build locally before any deployment.

## Git Workflow

main = Stable source
develop = Integration branch, if adopted
feature/* = New development
hotfix/* = Urgent corrections

Review git diff before committing.
Never blindly use git add . on this repository.

## Production Release Checklist

- Check Home and Navigation
- Check Login, Signup and OTP
- Check Password Recovery
- Check Strategy Replay and published PnL
- Check all broker connections
- Check subscription plans
- Check mobile layout
- Check environment variables
- Review build and test results
- Compare against current production
- Deploy to preview before production
- Keep a verified rollback version

## Important

Do not deploy this local source blindly.
Live Firebase contains direct release patches that
may not yet exist in Git.

This guide is a preliminary module map.
Actual imports and runtime dependencies require review.