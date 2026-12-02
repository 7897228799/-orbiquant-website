# ORBIQUANT - All Broker Selection Foundation

This is a staging-only setup. No broker is connected and this does not activate a live trading service.

Four supported brokers: Zerodha, Angel One, Dhan, Kotak Neo.

The module `backend/app/orbiquant_broker_registry.py` lists the supported brokers,
read-only intent, token/login patterns, and conservative data availability gates.
`frontend/src/components/OrbiquantBrokerHub.jsx` is a ready-to-integrate UI component.
It is intentionally **not routed** in the frontend: exposing a broker admin console
without verified server-side owner/admin authorization would be unsafe.

Needed for real integration:
1. Inspect current FastAPI auth and account owner role checks.
2. Add server-side admin-only endpoints and encrypted credential persistence.
3. Implement and verify approved provider-specific OAuth/session flows.
4. Confirm market-data entitlements and index/options historical coverage.
5. Use existing tested strategies, not synthetic trades, to generate daily results.
6. Keep paper-only; do not expose strategy source or Buy/Sell signals in public replay.

Never put broker API credentials in React, Vite env variables, Firebase Hosting,
JavaScript bundles, logs, chat, or GitHub. Do not accept arbitrary Python strategy
code through an unauthenticated endpoint or run it in the web process.

Run local tests:
  python -m unittest backend/tests/test_orbiquant_broker_registry.py

This bundle does not deploy or modify current authentication / customer records.