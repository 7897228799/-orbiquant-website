# Orbiquant Code Ownership

## Frontend

| Module | Responsibility |
|---|---|
| App.jsx | Routing and application composition |
| components/ | Shared UI and page components |
| features/replay/ | Strategy Replay |
| assets/ | Website branding |
| public/ | Static assets and published P&L |

## Backend

| Module | Responsibility |
|---|---|
| promo_main.py | Application API composition |
| promo_entry.py | Public deployment entry |
| leads.py | Accounts and persistence |
| password_reset.py | Password recovery |
| broker_connections.py | Broker connection management |
| payments.py | Payment integration |
| performance.py | Performance data |

## Administration

tools/OrbiquantDailyPnL contains the P&L administration utility.

## Development principles

- Keep business logic separate from presentation.
- Preserve existing API contracts.
- Avoid duplicate functions.
- Use descriptive identifiers.
- Keep credentials outside source control.
- Test changes before merging.
- Preserve existing deployment entry points.
