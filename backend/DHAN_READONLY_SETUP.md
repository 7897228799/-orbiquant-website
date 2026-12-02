# ORBIQUANT â€” Dhan read-only integration foundation

This setup adds a **standalone, non-mounted** backend client. The public site and
existing FastAPI routes are intentionally unchanged until authenticated admin
routes are reviewed. It does **not** connect a real Dhan account automatically.

Files:
- `app/orbiquant_dhan_data_readonly.py`: API v2 GET profile / POST intraday / POST rollingoption only.
- `tools/check_orbiquant_dhan.py`: temporary token profile/Data API check.
- `tools/test_orbiquant_dhan.py`: offline tests.

Obtain token at https://web.dhan.co > My Profile > Access DhanHQ APIs.
Dhan documents 24-hour manual access tokens. Dhan market data may need a paid
Data API subscription. Never share token, PIN, password, TOTP or API secret.

Do not paste user-provided Python strategy code into the running web server or
call `exec`/`eval` on it. Use a restricted admin service with an isolated worker.
Historical-strategy P&L requires actual strategy execution rules, strike/expiry
mapping, fees, taxes, slippage, and verified historical data availability.

This client deliberately cannot place trades. Avoid redistributing broker market
candle data publicly without confirming data licences and permissions.

Next integration step (after source inspection):
1. Confirm existing auth/admin role rules and broker_connections.py encryption.
2. Mount admin-only routes to test Dhan token, attach encrypted credentials to the
   correct user, and perform licensed historical downloads.
3. Run backtest jobs asynchronously and save audited results keyed by strategy,
   version, symbol, trading date, data version and fee assumptions.
4. Public `/replay` returns ONLY authorized `net_pnl` and `status`, without trade
   timestamps, strikes, buys/sells, strategy code or broker credentials.
5. No result = `Data unavailable`, not a fake profit/loss.

Nothing here is deployed, and no current customer data is modified.