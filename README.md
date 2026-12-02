# Orbiquant Fintech

Private full-stack fintech source repository.

## Technology

- React / Vite frontend
- Python / FastAPI backend
- SQLite / PostgreSQL support
- Firebase and Render configuration
- Future AWS migration planned

## Project structure

- frontend/src/app: root component and route table
- frontend/src/components: shared UI components
- frontend/src/context: React context providers
- frontend/src/features: feature modules (promo, auth, account, brokers, legal, replay)
- frontend/src/lib: API client and shared constants
- frontend/src/assets: Brand assets
- frontend/public: Public files
- backend/app: APIs and business services
- backend/migrations: Database migrations
- backend/tests: Automated tests
- tools: Administration utilities
- scripts: Development utilities
- deploy: Deployment notes and files served only by the live host
- docs: Developer documentation

## Local startup

See START_HERE_HINDI.md and RUN_IN_VSCODE_HINDI.md.

## Frontend build

cd frontend
npm ci
npm run build

## Backend syntax check

python -m compileall backend/app

## Documentation

See docs/CODEBASE_MAP.md
See docs/DEVELOPER_HANDOFF.md
See docs/LIVE_DEPLOYMENT.md
See docs/deployment/AWS.md

## Security

Never commit environment credentials, customer data,
broker tokens or private databases.

Live trading and payment availability must be verified
against the actual deployed configuration.

## Development

Use feature, fix and refactor branches.
Review and test changes before merging into main.
