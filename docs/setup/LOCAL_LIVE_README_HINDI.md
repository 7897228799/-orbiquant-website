# Original Orbiquant website — local live market connection

- Existing original homepage/Bull/design/4-broker project preserved.
- On **localhost only**, homepage market cards listen to the SAME private Angel One WebSocket as `/markets`.
- Both homepage and `/markets` show **real received ticks**, never mock values. No ticks if market closed, broker denies feed, or token expired. Other promotional elements may still mention the planned app.
- Existing `/api/public/markets` is deliberately unchanged: **DO NOT expose private Angel broker quotes to public visitors** without NSE/BSE data display rights.

## Run
1. Extract ZIP, open folder in VS Code that contains START_ORBIQUANT.py.
2. If you already logged in successfully on your earlier project, your real tokens were stored **only** in that older `backend/.env` and were deliberately not included in this ZIP. Copy your own `backend/.env` locally from old project to this one using Windows File Explorer; NEVER upload it to chat/GitHub.
3. If no valid local session, run `py -3 CONFIGURE_ANGEL_ONE_LOCAL.py` and provide PIN/TOTP through hidden prompts.
4. Run `py -3 START_ORBIQUANT.py`.
5. Open `http://127.0.0.1:5173` and `http://127.0.0.1:5173/markets`.
6. Check market hours; broker ticks are not guaranteed every millisecond.

## Diagnostic
- Browser F12 > Network > WS > `/api/local/angel/stream` should establish status `connected` during authorised sessions.
- If backend port 8000 is occupied, stop the older Orbiquant process first (inspect PID before stopping).
- Verify Vite `/api` proxy includes `ws:true` (already configured).
- If login is successful but quotes unavailable, verify market entitlement, broker WebSocket subscription, symbol tokens, and expiry.

## Security
No real orders and no public redistribution. `backend/.env` is excluded from the package. Previously exposed API Key should be rotated.
