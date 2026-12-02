# ORBIQUANT — Developer Workflow

## First steps

1. Read the root README, `docs/CODEBASE_MAP.md` and `docs/LIVE_DEPLOYMENT.md`.
2. In `frontend/`, use `npm ci` and `npm run build`.
3. In `backend/`, create an isolated Python environment and install `requirements.txt`.
4. Check the Firebase project, FastAPI entrypoint, and actual Render service independently.
5. Run `node scripts/orbiquant-code-audit.cjs` from the repository root for a local inventory. The generated reports are intentionally ignored, not required onboarding files.

## Code quality rules

- React: one reusable component or hook per file; keep pages in feature folders and routes in the app root.
- Python: separate routers, authentication, business logic and broker adapters; do not execute arbitrary pasted strategy code in a public web worker.
- Use clear names, narrow functions, explicit errors and consistent formatting.
- Do not mix synthetic demo trades with manually published historical performance.
- Do not claim broker tokens auto-renew without verifying provider contracts.
- Delete code only after checking imports, route entrypoints, scripts, static assets and tests.

## Production guardrails

- Paper trading only. No real order placement by default.
- Preserve credentials, customer records, migration history, payment IDs and access controls.
- Never commit environment secrets, tokens or local databases.
- Verify login, signup, checkout, Replay, admin and mobile behavior in a non-production environment.
- Run build and test checks and inspect the diff before committing.
- Do not merge or deploy just to synchronize GitHub. Verify live release provenance separately.

See the root `CONTRIBUTING.md` for the review checklist.
