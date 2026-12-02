# Orbiquant — Motilal Oswal Free API (localhost, read-only)

**Kya ready hai:** Official MOFSL `getindexdatabyexchangename` API se index codes lookup aur `getindexltpdata` API se NIFTY / BANKNIFTY / SENSEX LTP snapshot. Angel One, Zerodha aur Dhan connectors unchanged hain. No mock data; real trading/orders OFF.

**Kya abhi ready NAHI hai:** Tumhara Motilal account automatically authorised nahi hua hai. API key, API secret, official login Auth Token, `getaccesstoken` se Access Token aur required network/device headers Motilal Oswal ke portal se tumhe apne account ke liye lene honge. Main ya Orbiquant sirf Client ID se token nahi bana sakte.

## Official Motilal activation

1. Official portal: https://invest.motilaloswal.com/moAPI/
2. Login karo; App/API Key create karo (required consent). Broker eligibility aur any charges/permissions portal par confirm karo. Official marketing site free REST API access advertise karti hai.
3. Official broker login `https://invest.motilaloswal.com/OpenAPI/Login.aspx?apikey=YOUR_API_KEY` se Auth Token receive karo; pehle apni app par registered redirect URL hona zaroori hai. Motilal ke authorised API flow se Access Token lo. **OTP / broker login bypass mat karo.**
4. Windows VS Code project root terminal mein: `py CONFIGURE_MOTILAL_LOCAL.py` chalao. Prompts mein secret values locally paste karo. Ye values `backend/.env` mein save hoti hain (GitHub par nahi). Tool password/secret chat ko nahi bhejta. Agar kuch fields nahi pata to pehle official portal/support se pata karo.
5. Backend restart karo, website par Login → Market Explorer → **Motilal Oswal** select karo. Ye page 15 seconds mein refresh karega. Market closed ho to last traded price stale ho sakti hai.
6. Agar `Feed unavailable: ...` aaye, displayed error mein missing `.env` names ya session problem dikhegi. Real authorisation ke bina feed blank rahegi.

## Critical guardrails

- Secret `.env` GitHub / Render / public website par upload na karo. Personal broker API data sirf localhost par display karo; public redistribution ke liye exchange/licensing agreement alag chahiye.
- Broker trading account ≠ registered API app. Market API ke liye initial authorisation chahiye, official broker token expiry par renew/login ho sakta hai. MO API documentation ke mutabik Auth Token 6 AM expire hone ka rule listed hai; daily login policy bhi docs FAQ mein hai.
- No BUY/SELL endpoints. Order execution disabled.
- Motilal Index LTP document mein data **index points** mein aata hai; equity LTP ki paisa conversion index par apply nahi hoti.
- Index names aur index codes official authenticated index-data API se autodiscover hote hain; mismatched index returns unavailable rather than fake value.

## Angel One NIFTY/BANKNIFTY blank kyun hai?

Latest Orbiquant frontend default broker **Angel One** hai. Jab tak `backend/.env` mein `LOCAL_PRIVATE_QUOTES_ENABLED=true`, Angel API Key, fresh session token aur current official instrument tokens configured nahi hain, `Feed unavailable` sahi status hai. Motilal free API connector add karne se Angel ki missing credentials magically create nahi hongi.

## Official references

- Main docs: https://invest.motilaloswal.com/moAPI/APIDocumentation/Introduction
- API key portal: https://invest.motilaloswal.com/moAPI/
- FAQ: https://invest.motilaloswal.com/moAPI/APIDocumentation/FAQ
