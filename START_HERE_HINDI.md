# Orbiquant - VS Code / Localhost One-Click Start

**ZIP ko Extract All karna zaroori hai. ZIP ke andar se run mat karna.**

## Steps
1. Downloaded ZIP par **Right Click → Extract All** karo.
2. VS Code kholo → **File → Open Folder** → extracted `Orbiquant-VSCode-Ready` folder select karo.
3. VS Code: **Terminal → Run Task → Start Orbiquant (install + launch)** select karo. Shortcut **Ctrl+Shift+B** hai.
4. First run par Python dependencies (`pip`) aur React/Vite (`npm`) install honge; internet required hai.
5. **Website automatically browser mein** khulegi, normal URL `http://127.0.0.1:5173` hai. API: `http://127.0.0.1:8000/api/health`.
6. Band karne ke liye VS Code task terminal mein **Ctrl+C**.

**Alternative:** VS Code terminal mein ek line `py -3 START_ORBIQUANT.py` paste karo. Folder location koi bhi ho, launcher apna root detect karta hai. Windows System32 mein venv nahi banega.

## Requirements
- Windows 10/11, Python 3.10+ with `py` launcher, Node.js modern LTS (22.12+ or newer), VS Code.
- Dependency download ke liye internet. `pip`/`npm` failure par terminal message padho.
- **Smart App Control disable mat karna.** Downloaded `.bat` run karna zaroori nahi.

## Included features
Original Bull, cinematic splash per page load, dark animated promo UI, account sign-up/login, broker interest page (4 brokers), Market Explorer, Performance Stats (real imported trade CSV), free/basic/pro plan showcases, WhatsApp/Telegram/Google Play prompt framework.

## Limits / security
- **Real trading aur payments OFF.** Website demo/promotional mode hai; broker connect karne se real account activate nahi hota.
- **Real prices tabhi** jab apne authorised broker API credentials aur correct entitlements configure hon. By default `LOCAL_PRIVATE_QUOTES_ENABLED=false` aur public feed disabled hai; fake live quotes nahi aayengi.
- SENSEX BSE feed permission ke bina available nahi ho sakta. Public redistribution ke liye market-data licence chahiye.
- User logins local SQLite `backend/data/promo_leads.sqlite3` mein save hote hain. Production public launch se pehle email verification, reset, CAPTCHA, privacy and rate limiting strengthen karein.
- Local secrets `backend/.env` mein hain. **GitHub/chat mein upload mat karo.**

## Troubleshooting
- `py is not recognized` → Python install / launcher PATH fix karo.
- `npm not found` → Node.js LTS install karke VS Code reopen karo.
- `getaddrinfo EAI_AGAIN` → internet/DNS/npm registry connection failure hai, project code error nahi.
- `Port 8000 already in use` → purana backend server Ctrl+C se stop karo.
- Website `5174` pe khulti hai? Launcher uska correct link dikhayega.
- Error screenshot mein credentials show mat karo.
