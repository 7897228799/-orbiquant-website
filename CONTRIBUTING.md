# Contributing to Orbiquant

Create a feature, fix or refactor branch from main. Keep changes small and describe user-visible differences in the pull request. Never use real customer data, credentials or orders in development.

## Local checks

Use Node 22 and Python 3.12, matching CI. From the root, after installing frontend and backend dependencies:

```powershell
cd frontend
npm ci
npm run build
cd ..
python -m compileall -q backend/app backend/tests
node scripts/orbiquant-code-audit.cjs
git diff --check
```

Existing backend checks are standalone scripts, not a single pytest suite. In an isolated test environment with no production credentials and a disposable database, run from the root:

```powershell
$env:PYTHONPATH = "$PWD/backend/app;$PWD/backend"
python backend/tests/test_orbiquant_broker_registry.py
python backend/tests/test_motilal_market.py
python backend/tests/test_password_reset_release.py .
```

Review test setup before execution; the password-reset script mocks email and uses a temporary SQLite database. Ensure the market test also has an isolated database and no production environment. Syntax checks alone do not establish correctness.

## Review checklist

- [ ] Build and relevant tests pass; failures and skipped checks are documented.
- [ ] No secrets, private strategies, customer data or database files are staged.
- [ ] No unapproved changes to routes, authentication, payments, P&L or trading behavior.
- [ ] Removed files are proven unused by imports, dynamic loading, scripts and deployment.
- [ ] Documentation reflects the current code and configuration.
- [ ] Non-production smoke tests cover changed behavior, including mobile UI when relevant.
- [ ] Live deployment and rollback plan is reviewed separately before release.

A pull request is not a production deployment. See [live deployment notes](docs/LIVE_DEPLOYMENT.md).
