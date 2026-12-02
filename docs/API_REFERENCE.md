# API reference

Base URLs:

| Environment | Base |
|---|---|
| Local | `http://127.0.0.1:8000` |
| Current live | `https://orbiquant-backend.onrender.com` |
| AWS target | the App Runner service URL or `https://orbiquant.in` |

All endpoints return JSON unless noted. API paths not listed here return
`404 {"detail":"Not available on the promotional website"}`.

## Conventions

- Authentication uses the HTTP-only cookie `orbiquant_promo_session`, set by login and
  registration. Send requests with `credentials: 'include'`.
- State-changing account routes validate the `Origin` header against
  `PROMO_ALLOWED_ORIGINS` / `ALLOWED_ORIGINS`.
- Validation errors use FastAPI's standard `{"detail": ...}` shape.
- Protected endpoints return `401` without a valid session.
- The public API never returns passwords, session tokens or broker credentials.

## Public

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Service status and feature flags |
| GET | `/api/public/config` | Play Store, WhatsApp, Telegram, support details |
| GET | `/api/public/markets` | NIFTY, BANKNIFTY and SENSEX display quotes |

### `GET /api/health`

```json
{
  "ok": true,
  "service": "orbiquant-public-promo",
  "trading_enabled": false,
  "payments_enabled": false,
  "broker_connections_enabled": false,
  "promo_accounts_enabled": true
}
```

The flags describe the intended public mode. Verify the deployed configuration before
making claims about payments or broker connectivity.

### `GET /api/public/config`

```json
{
  "play_store_url": "",
  "whatsapp_channel_url": "https://wa.me/918103571528",
  "telegram_url": "https://t.me/Orbiquant",
  "customer_care_phone": "8103571528",
  "support_email": "support@orbiquant.in",
  "trading_enabled": false,
  "payment_enabled": false
}
```

External links are accepted only from approved HTTPS hosts.

### `GET /api/public/markets`

Returns the three indices. A quote is `live` or `delayed` only when the configured feed
returns a valid, recent price. Otherwise it is `unavailable` with `null` values.

```json
{
  "source": null,
  "quotes": [
    {
      "symbol": "NIFTY",
      "name": "NIFTY 50",
      "exchange": "NSE",
      "status": "unavailable",
      "price": null,
      "change": null,
      "change_percent": null,
      "asof": null
    }
  ],
  "trading_enabled": false,
  "notice": "Display-only market data. No orders or account access.",
  "feed_status": "not_authorized"
}
```

## Authentication

Prefix: `/api/auth`

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/register` | No | Create an account and start a session |
| POST | `/login` | No | Sign in with email or mobile |
| GET | `/me` | Yes | Current user |
| POST | `/logout` | Yes | Delete the session and clear the cookie |
| PATCH | `/contact-preference` | Yes | Update marketing opt-in |
| PATCH | `/broker-interests` | Yes | Save up to four broker interests |
| DELETE | `/account` | Yes | Delete the account and its imported trades |

### `POST /api/auth/register`

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "phone": "9876543210",
  "password": "at-least-10-characters",
  "contact_opt_in": false
}
```

`201` response: `{ "user": { ... } }`. Duplicate email or phone returns `409`.

### `POST /api/auth/login`

```json
{
  "identifier": "user@example.com",
  "password": "at-least-10-characters"
}
```

`identifier` may be an email address or an Indian mobile number. Five failed attempts lock
the account for 15 minutes.

### `PATCH /api/auth/contact-preference`

```json
{ "contact_opt_in": true }
```

### `PATCH /api/auth/broker-interests`

```json
{ "brokers": ["Zerodha", "Angel One"] }
```

Accepted names: `Zerodha`, `Angel One`, `Dhan`, `Kotak Neo`.

## Password recovery

### Reset-link flow (used by the public page)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/password/forgot` | No | Send a reset link |
| POST | `/api/auth/password/reset` | No | Set a new password with the token |

`POST /api/auth/password/forgot`

```json
{ "email": "user@example.com" }
```

The response is intentionally generic:

```json
{ "message": "If the email is registered, a password reset link will be sent." }
```

The link points to `PUBLIC_BASE_URL/reset-password?token=...` and expires in 15 minutes.
`PUBLIC_BASE_URL` must currently be `https://orbiquant.in` or
`https://www.orbiquant.in`; change the allow-list if the production domain changes.

`POST /api/auth/password/reset`

```json
{
  "token": "token-from-the-email",
  "password": "new-password-at-least-10-characters"
}
```

A successful reset invalidates all existing sessions and reset tokens for the user.

### Optional OTP flow

Prefix: `/api/auth/password`

| Method | Path | Purpose |
|---|---|---|
| GET | `/status` | Whether email delivery is configured |
| POST | `/request-reset` | Send a six-digit code |
| POST | `/confirm-reset` | Set a new password with the code |

This flow exists in `backend/app/password_reset.py` but is not linked from the public
forgot-password page.

## Performance

Prefix: `/api/performance` (all endpoints require authentication)

| Method | Path | Purpose |
|---|---|---|
| GET | `` | List the user's imported trades |
| POST | `/import` | Replace the user's trades with a CSV import |
| DELETE | `` | Delete all imported trades |

`POST /api/performance/import`

```json
{
  "trades": [
    {
      "trade_date": "2026-11-30",
      "symbol": "NIFTY",
      "net_pnl": 1250.5,
      "broker": "Zerodha"
    }
  ],
  "confirm_net_after_costs": true
}
```

Limits: 1 to 5,000 rows, net P&L after all costs, no future dates. The data is user-supplied
and is not verified against a broker.

## Payments

Prefix: `/api/payments`

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/order` | Yes | Create a Razorpay order |
| POST | `/verify` | Yes | Verify a checkout result |
| GET | `/me` | Yes | List the user's payment records |
| POST | `/webhook` | Signature | Razorpay capture webhook |

`POST /api/payments/order`

```json
{ "plan": "Basic", "broker": "Zerodha" }
```

`POST /api/payments/verify`

```json
{
  "razorpay_order_id": "order_...",
  "razorpay_payment_id": "pay_...",
  "razorpay_signature": "..."
}
```

Payments require `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and
`RAZORPAY_WEBHOOK_SECRET`. Without them the endpoints return `503`.

## Broker connections

Prefix: `/api/brokers`

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/supported` | No | Supported brokers and capability flags |
| GET | `/connections` | Yes | List saved connections |
| POST | `/connect` | Yes | Store encrypted broker credentials |
| DELETE | `/{broker}` | Yes | Remove a saved connection |

`POST /api/brokers/connect`

```json
{
  "broker": "Zerodha",
  "credentials": { "api_key": "...", "access_token": "..." }
}
```

Credentials are encrypted with `BROKER_CREDENTIALS_ENCRYPTION_KEY` and are never returned.
This endpoint stores credentials only; live broker login, market feeds and orders are not
enabled by it.

## Local/private market data

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/local/markets?broker=Angel%20One` | No | Read-only snapshot from a local broker feed |
| WS | `/api/local/angel/stream` | No | Local Angel One tick stream |

These routes are intended for the owner's local machine. They return `unavailable` unless
local broker tokens are configured and `LOCAL_PRIVATE_QUOTES_ENABLED=true`. Never enable
them on a public server without reviewing the licensing and security implications.

## Error examples

```json
{ "detail": "Incorrect email or password" }
```

```json
{ "detail": "Reset link is invalid or expired. Request a new one." }
```

```json
{ "detail": "Not available on the promotional website" }
```
