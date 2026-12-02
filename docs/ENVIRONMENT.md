# Environment configuration

There are two separate configuration surfaces:

1. **Frontend build variables** are public and are inlined into the JavaScript bundle.
2. **Backend variables** are private and must be set on the server.

Never put a secret in a frontend variable.

## Frontend

| Variable | Required | Value | Notes |
|---|---|---|---|
| `VITE_API_BASE_URL` | Production | `https://orbiquant-backend.onrender.com` today | Absolute backend origin |

`frontend/.env.production` is committed because it contains only the public API URL:

```dotenv
VITE_API_BASE_URL=https://orbiquant-backend.onrender.com
```

When the backend moves to AWS, change this value to the App Runner URL and rebuild. For the
single-container AWS deployment the value should be empty, because the SPA and API share an
origin:

```dotenv
VITE_API_BASE_URL=
```

Local development uses the Vite proxy and needs no variable.

`VITE_*` values are compiled into the bundle. They are not secrets and cannot be changed
without a rebuild.

## Backend

Set these in the Render dashboard, AWS App Runner, AWS Secrets Manager or a local
`backend/.env`. Start from `backend/.env.example`.

### Core

| Variable | Required | Example | Purpose |
|---|---|---|---|
| `APP_ENV` | Production | `production` | Enables production checks |
| `DATABASE_URL` | Production | `postgresql://user:pass@host/db` | Persistent database |
| `JWT_SECRET` | Production | 64 random characters | Session token hashing |
| `PUBLIC_BASE_URL` | Production | `https://orbiquant.in` | Reset links and origin checks |
| `ALLOWED_ORIGINS` | Production | `https://orbiquant.in,https://www.orbiquant.in` | Additional allowed origins |
| `PROMO_ALLOWED_ORIGINS` | Production | same as above | CORS for `/api` |

`DATABASE_URL` may start with `postgres://` or `postgresql://`; the application rewrites it
to the installed `psycopg` driver. Production refuses to start without a database URL and a
strong `JWT_SECRET`.

### Public links and market display

| Variable | Default | Purpose |
|---|---|---|
| `ORBIQUANT_PLAY_STORE_URL` | empty | Google Play listing; must be `https://play.google.com/...` |
| `ORBIQUANT_WHATSAPP_CHANNEL_URL` | `https://wa.me/918103571528` | WhatsApp channel |
| `ORBIQUANT_TELEGRAM_URL` | `https://t.me/Orbiquant` | Telegram channel |
| `PUBLIC_MARKET_DISPLAY_AUTHORIZED` | `false` | Must be `true` before any public quote is shown |
| `PROMO_MARKET_FEED_URL` | empty | Licensed HTTPS quote feed |
| `PROMO_MARKET_FEED_TOKEN` | empty | Bearer token for that feed |

The feed contract is in `docs/PROMO_FEED_CONTRACT.md`. If authorisation, URL or freshness
checks fail, the API returns `unavailable` rather than an invented price.

### Email and password reset

| Variable | Used by | Purpose |
|---|---|---|
| `RESEND_API_KEY` | Reset-link flow | Resend API key |
| `RESET_FROM_EMAIL` | Reset-link flow | Verified sender address |
| `PASSWORD_RESET_FROM` | Optional OTP flow | Verified sender address |
| `PASSWORD_RESET_AUTO_MIGRATE` | Optional OTP flow | `1` to create its table automatically on PostgreSQL |

The public forgot-password page uses the reset-link flow. Without `RESEND_API_KEY` and
`RESET_FROM_EMAIL`, it returns a configuration error.

### Payments

| Variable | Purpose |
|---|---|
| `RAZORPAY_KEY_ID` | Razorpay key id |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook signature verification |

Without these, checkout endpoints return `503`. The public health response still reports
`payments_enabled: false`; verify the deployed keys before claiming payments are live.

### Broker connections

| Variable | Purpose |
|---|---|
| `BROKER_CREDENTIALS_ENCRYPTION_KEY` | Fernet key used to encrypt stored broker credentials |

Generate a Fernet key once and keep it stable. Changing it makes existing stored
credentials unreadable.

### Local-only market data

These must stay disabled on public servers:

| Variable | Default | Purpose |
|---|---|---|
| `LOCAL_PRIVATE_QUOTES_ENABLED` | `false` | Enables local broker feeds |
| `LOCAL_ANGEL_API_KEY` | empty | Angel One API key |
| `LOCAL_ANGEL_ACCESS_TOKEN` | empty | Angel One access token |
| `LOCAL_ANGEL_REFRESH_TOKEN` | empty | Angel One refresh token |
| `LOCAL_ANGEL_FEED_TOKEN` | empty | Angel One feed token |
| `LOCAL_ANGEL_CLIENT_CODE` | empty | Angel One client code |
| `LOCAL_ANGEL_NIFTY_TOKEN` | empty | NIFTY index token |
| `LOCAL_ANGEL_BANKNIFTY_TOKEN` | empty | BANKNIFTY index token |
| `LOCAL_ANGEL_SENSEX_TOKEN` | empty | SENSEX index token |

Additional local broker variables are documented in `backend/.env.example`.

### Compatibility flags

`render.yaml` also sets:

| Variable | Value | Note |
|---|---|---|
| `PUBLIC_DEMO_MODE` | `true` | Public demo posture |
| `LIVE_ORDERS_ENABLED` | `false` | Must stay false |

Keep these values unless the product is deliberately changed.

## Where to set them

### Local

Copy `backend/.env.example` to `backend/.env` and edit only what you need. The file is
git-ignored.

### Render

Set variables in the service's Environment section. `render.yaml` lists the expected keys.

### AWS App Runner

Set non-secret values directly in the service configuration. Put `DATABASE_URL`,
`JWT_SECRET`, `RESEND_API_KEY`, `RAZORPAY_*` and `BROKER_CREDENTIALS_ENCRYPTION_KEY` in AWS
Secrets Manager and reference them from the service.

### AWS RDS

The database URL has this shape:

```text
postgresql://orbiquant:password@your-rds-endpoint:5432/orbiquant
```

Use SSL according to the RDS parameter group. Keep the database in a private subnet and
allow only the App Runner VPC connector security group.

## Secret handling rules

- Never commit `backend/.env`, AWS keys, Razorpay secrets, Resend keys or broker tokens.
- Never print secrets in logs, screenshots, issues or chat.
- Rotate a secret immediately if it is exposed.
- Use different secrets for development, staging and production.
- `frontend/.env.production` must contain public values only.
