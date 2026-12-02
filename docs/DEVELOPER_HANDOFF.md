# ORBIQUANT â€” Developer Handoff

## Purpose
Indian options strategy SaaS with a React/Vite frontend and a FastAPI backend.
Check implementation details in the current source; previous scripts and public GitHub
may not match the local Windows working tree.

## Runtime layout

- `frontend/src/`: React UI, navigation, strategy/replay components and styles
- `frontend/firebase.json`: Firebase Hosting settings (do not recreate blindly)
- `backend/app/`: API, authentication, broker/data integrations
- `backend/tests/`: available backend tests
- `scripts/orbiquant-code-audit.cjs`: dependency-free code quality inventory
- `.orbiquant-reports/ORBIQUANT_CODE_AUDIT.md`: generated local review report

## Non-negotiable product behaviour

- Trading must remain paper-only; never enable real orders as part of cleanup.
- Preserve user accounts, backend authorization, database IDs, Razorpay and plan validation.
- Preserve the 3D bull, opening cinematic, route-specific pages and broker auto-select.
- Preserve demo Replay candles and **demo** E/X markers; these are not real executions.
- Public historical P&L must come from the operator's published daily records, not synthetic candles.
- Four strategies: ThetaShield, TrendArmor, Decaymax, SleepTight.
- Supported brokers: Zerodha, Angel One, Dhan, Kotak Neo.
- Treat secrets, broker credentials, .env, customer data and private strategy logic as sensitive.

## Repeatable checks

```powershell
cd frontend
npm run build
cd ..
node scripts/orbiquant-code-audit.cjs
```

Run existing frontend/backend tests as available. Review the audit's *potential* orphan
and debug findings manually; do not run blanket dead-code deletion. Smoke-test login,
register, broker selection, pricing/payment, admin publishing and calendar replay.

## Deployment

Cleanup does not deploy. Compare `git status` and current local files with `main`
before committing. Do not overwrite uncommitted work. After review and approval,
deploy with the **existing** `frontend/firebase.json` project configuration.