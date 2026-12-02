ORBIQUANT PERFORMANCE + LOCAL READ-ONLY LIVE QUOTES
=================================================

WHAT IS REAL AND WHAT IS NOT
- /performance: shows your imported real trade net-P&L values; not synthetic/example data.
- CSV import is USER SUPPLIED, not independently verified by brokers.
- /markets: broker API LTP snapshots on local machine only, only with valid official auth/data entitlements.
- No live trading, no paper order placement, no payment collection.
- No personal market-data redistribution to public website.

LOCAL RUN (Windows)
1. Extract ZIP to a fresh folder.
2. Double-click START_PROMO_WINDOWS.bat. It installs Python/npm dependencies and starts servers.
3. Open http://localhost:5173 (or Vite URL shown), register/login.
4. Account > Performance Statistics. CSV columns exact:
     trade_date,symbol,net_pnl,broker
     [YYYY-MM-DD],[symbol],[net realized P&L after all charges],[broker]
   Do not include mock/example gains as actual transactions.
   The CSV file must include actual trade data from your own broker export and NET realized P&L.
5. Account > Market Explorer. Initially 'Feed unavailable' is correct until API tokens supplied.

LOCAL PRIVATE BROKER MARKET FEED (Owner only)
1. Copy backend/.env.example to backend/.env (if .env absent).
2. LOCAL_PRIVATE_QUOTES_ENABLED=true
3. Supply ONLY approved broker API keys/current tokens in backend/.env; do not send in chat.
4. Restart the backend. Choose broker in /markets and observe data (LTP snapshots).
5. All four providers have a read-only connector, but ZERO real broker sessions were tested here.
6. 'Angel One' needs current NIFTY/BANKNIFTY/SENSEX instrument tokens from the official master.
7. 'Motilal Oswal' needs active API session, secret, current official index codes + required app/client headers.
8. DhanHQ market-data entitlements may require paid access. Zerodha Kite Connect access may require paid plan.
9. Broker token expiry or API denial -> status unavailable/reconnect required, never fake numbers.
10. A retrieved quote's timestamp is server receipt time, NOT exchange tick time: status SNAPSHOT TIME UNVERIFIED.

YOUR SOURCE CODE STAYS PRIVATE
- backend/.env, private strategies and broker auth credentials must never enter GitHub.
- This promo project has no strategy code and never places live orders.
- Keep PUBLIC_MARKET_DISPLAY_AUTHORIZED=false unless explicit public display/redistribution licence obtained.
- Deploy only marketing/lead/performance app on public web; /api/local/markets is off in production by design.

PERFORMANCE CSV LIMITATIONS
- Does NOT independently fetch a broker trade history; only imports real CSV you export.
- Don't advertise uploaded statistics as independently audited, future returns or strategy track record.
- Net P&L, win rate, average profit/loss, profit factor, monthly calendar are computed from imported values.
- Return % requires invested capital, hence omitted rather than invented.
- Brokerage/charges MUST be included in the net P&L CSV; code cannot derive those from unknown files.

VERIFY
- http://localhost:8000/api/health
- Register/login, import private CSV. Refresh page and confirm persistence.
- http://localhost:5173/performance (requires signed-in account)
- http://localhost:5173/markets (requires signed-in account)
- Real quotes only when broker session + entitlement configured and provider reachable.
