# ORBIQUANT — Developer Workflow

## First steps

1. Read `docs/CODEBASE_MAP.md` and `.orbiquant-reports/ORBIQUANT_FINAL_PRO_REFACTOR.md`.
2. In `frontend/`, use `npm ci` when lockfile exists, then `npm run build`.
3. In `backend/`, create an isolated Python environment and install `requirements.txt`.
4. Check `frontend/firebase.json`, existing FastAPI entrypoint and Render environment independently.

## Code quality rules

- React: one reusable component/hook per file; keep pages in feature folders and routes in the app root.
- Python: keep API routers, auth, business logic and broker adapters separate; never execute arbitrary pasted strategy code in a public web worker.
- Use normal names, narrow functions, explicit error states and consistent formatting. Remove comments only if they do not explain a business rule.
- Do not mix synthetic demo trades with manually published historical backtest performance.
- Do not claim broker tokens auto-renew without verifying each provider's API contract.

## Production guardrails

- Paper trading only. No real order placement by default.
- Do not change credentials, customer data, migration history, payment IDs or access controls in a style cleanup.
- Never commit `.env`, `.pem`, tokens or local P&L/admin databases.
- Build success is not enough: verify routes, Login/Signup, checkout, Replay, Admin and mobile.
- Run `git diff --check` and inspect diffs before committing or deploying.
