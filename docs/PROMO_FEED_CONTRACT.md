# Orbiquant promotional public market-feed integration

The public advertising website **never** uses an individual's broker tokens. Market data must come from a separately contracted provider explicitly permitting **public website display / redistribution** for NSE NIFTY, NSE BANK NIFTY and BSE SENSEX. Check both exchanges' rights and credit the provider.

Set server environment variables (never in frontend JS or GitHub):

- `PUBLIC_MARKET_DISPLAY_AUTHORIZED=true` **only after receiving an applicable public-display licence**
- `PROMO_MARKET_FEED_URL=https://your-licensed-service.example/api/public-quotes` (replace with actual HTTPS server endpoint, not a placeholder)
- `PROMO_MARKET_FEED_TOKEN=...` (optional provider bearer credential)

The `GET` endpoint must return JSON similar to this **structure** (example intentionally contains NO invented prices):

```json
{
  "source":"Licensed provider name",
  "quotes":{
    "NIFTY":{"exchange":"NSE","price":null,"change":null,"change_percent":null,"asof":"2026-10-26T09:16:00+05:30","delayed":false},
    "BANKNIFTY":{"exchange":"NSE","price":null,"change":null,"change_percent":null,"asof":"2026-10-26T09:16:00+05:30","delayed":false},
    "SENSEX":{"exchange":"BSE","price":null,"change":null,"change_percent":null,"asof":"2026-10-26T09:16:00+05:30","delayed":false}
  }
}
```

Replace `null` fields with authorised actual market numbers. The as-of timestamp must be refreshed; stale quotes (>3 min) display as unavailable rather than incorrectly labelled live. `delayed: true` labels them delayed. The frontend fetches the local read-only API every 15 seconds. The service does not run a stream or orders.

**Not a broker adapter:** The feed endpoint must be a website-licensed quote provider. A personal Dhan/Zerodha token is not a public-display data licence. Never put the token in `PROMO_MARKET_FEED_TOKEN` unless the provider explicitly grants public redistribution and the endpoint is operated for that licensed purpose.
