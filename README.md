# Orbiquant Fintech

React/Vite frontend and Python/FastAPI backend for the Orbiquant website.
Treat this source tree as confidential business code. Repository visibility is managed
in GitHub Settings; the owner must verify private visibility separately.

## Start here

| Task | Location |
|---|---|
| Website routes and layout | `frontend/src/app/` |
| Shared UI and brand components | `frontend/src/components/` |
| Feature-specific frontend logic | `frontend/src/features/` |
| Authentication state and API client | `frontend/src/context/`, `frontend/src/lib/` |
| Backend API and services | `backend/app/` |
| Backend tests and migrations | `backend/tests/`, `backend/migrations/` |
| Deployment configuration | `frontend/firebase.json`, `render.yaml`, `Dockerfile.render`, `deploy/` |
| Developer onboarding | [Codebase map](docs/CODEBASE_MAP.md), [Developer handoff](docs/DEVELOPER_HANDOFF.md) |
| Production release constraints | [Live deployment](docs/LIVE_DEPLOYMENT.md) |

## Development setup

Prerequisites: Node.js 22 (matches CI), Python 3.12 (matches CI), Git.

From the repository root, in Windows PowerShell:

```powershell
cd frontend
npm ci
npm run dev
```

In a second terminal, from the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.promo_main:app --host 127.0.0.1 --port 8000
```

Use local-only configuration and disposable test data. Consult the existing setup guides
before configuring external services. Never copy production secrets into Git or a frontend build.
See [Windows startup instructions](RUN_IN_VSCODE_HINDI.md) and
[developer workflow](docs/DEVELOPER_WORKFLOW.md).

## Before opening a pull request

Run the following from the repository root:

```powershell
cd frontend
npm ci
npm run build
cd ..
python -m compileall -q backend/app backend/tests
node scripts/orbiquant-code-audit.cjs
git diff --check
```

The audit is heuristic; its findings are not authorization to delete code.
See [contributing](CONTRIBUTING.md) for test commands and the review checklist.

## Deployment and safety

The checked-in Firebase configuration targets `orbiquant-e87d6`.
The repository's deployment notes document differences between the current live
Firebase build and this source tree. Do not assume that a GitHub commit is the
production release or that the older Render service is the API serving the live site.
Verify the actual production API URL and hosting settings before any release.

Keep live trading disabled unless a separate authorized and validated integration
exists. Do not change authentication, payment, customer data, or strategy behavior
as part of a formatting cleanup. Do not deploy from a review branch.
