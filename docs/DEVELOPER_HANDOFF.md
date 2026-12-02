# Developer handoff

This is the short operational summary. The full documentation lives in:

- `docs/ARCHITECTURE.md` — runtime architecture and module map
- `docs/DEVELOPER_GUIDE.md` — setup and common change recipes
- `docs/API_REFERENCE.md` — every endpoint
- `docs/ENVIRONMENT.md` — environment variables
- `docs/LIVE_DEPLOYMENT.md` — current live hosting
- `deploy/aws/README.md` — AWS hosting

## Current production

| Layer | Host |
|---|---|
| Website | Firebase Hosting, project `orbiquant-e87d6` |
| Frontend folder | `frontend/dist` |
| Backend | `https://orbiquant-backend.onrender.com` |
| Database | PostgreSQL |
| Repository | `https://github.com/7897228799/orbiquant-trading` |

A GitHub push does not deploy the website.

## Non-negotiable product behaviour

- Trading must remain paper-only; never enable real orders as part of cleanup.
- Preserve accounts, backend authorization, database IDs, Razorpay validation and plan
  limits.
- Preserve the 3D bull, opening cinematic, route-specific pages and broker auto-select.
- Preserve demo Replay candles and demo E/X markers; they are not real executions.
- Public historical P&L comes only from operator-published daily records.
- Strategies: ThetaShield, TrendArmor, Decaymax, SleepTight.
- Brokers: Zerodha, Angel One, Dhan, Kotak Neo.
- Keep the company CIN and support details in the footer.
- Never commit `.env`, broker tokens, customer data or private databases.

## Repeatable checks

```powershell
cd frontend
npm run build

cd ..
python -m compileall -q backend/app backend/tests
git diff --check
```

Smoke-test the public routes, login, registration, account, forgot/reset password, replay,
plans, performance and market pages. Some broker and payment features need credentials and
must be tested only in an approved environment.

## Deployment rule

Cleanup and refactoring do not deploy. Compare `git status` and the build against the live
site before committing or deploying. Use the existing Firebase project for the current
host, or follow `deploy/aws/README.md` for the AWS migration.
