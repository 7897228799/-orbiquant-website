# Angel One Session Auto Refresh — Orbiquant (local only)

1. SmartAPI portal mein app create karein.
2. `py -3 CONFIGURE_ANGEL_ONE_LOCAL.py` se initial authorised session generate karein. PIN/TOTP prompt mein enter hote hain, save nahi hote.
3. Initial JWT, feed token aur **refresh token** `backend/.env` mein save hote hain (local secret file).
4. Website start: `py -3 START_ORBIQUANT.py`. Market Explorer mein Angel One select karein.
5. JWT near expiry ho to backend official `generateTokens` endpoint use karke token renew karta hai. Updated tokens `backend/.env` mein save karta hai. Existing browser WebSocket disconnect hone par frontend ko reconnect karna chahiye.
6. Jab broker refresh reject kare ya midnight session end ho, **daily fresh TOTP login required** hai. `py -3 CONFIGURE_ANGEL_ONE_LOCAL.py` dobara chalaein. Refresh token se midnight expiry bypass nahi hoti.
7. Broker-connected REST/index market-data feeds only for private local authorised display. Public redistribution requires an exchange data licence.

Never upload `.env` or share API keys, access/refresh tokens, PIN, TOTP secret. Real order execution remains disabled.
