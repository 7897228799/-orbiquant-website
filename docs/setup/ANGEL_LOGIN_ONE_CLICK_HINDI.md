# Angel One login diagnosis — original Orbiquant project

1. SmartAPI portal se **exposed API key revoke/regenerate** karo. New key ko chat mein mat bhejo.
2. VS Code mein wahi folder kholo jisme `START_ORBIQUANT.py` hai.
3. Terminal command: `py -3 CONFIGURE_ANGEL_ONE_LOCAL.py`
4. API key, client code aur current NSE/BSE index tokens locally enter karo. PIN aur 6-digit current TOTP hidden prompts mein do.
5. Agar login success, `py -3 START_ORBIQUANT.py`, phir browser mein `/markets` select karo.
6. Agar failure, `Angel HTTP <status>`, broker code aur sanitized message dekho. Secrets, .env, complete response logs share mat karo.

**Possible cases:** HTTP 400/401: account/PIN/TOTP/app credentials check. HTTP 403: IP/permission restrictions check. HTTP 429: retry later. Broker response is authoritative. No login bypass and no guarantee that new API key will fix IP policy.

**Safety:** `.env` gitignore, PIN/TOTP never persisted. Existing frontend/Bull, customer care 8103571528, Telegram https://t.me/Orbiquant, support@orbiquant.in remain unchanged. Public live market redistribution requires exchange permission.
