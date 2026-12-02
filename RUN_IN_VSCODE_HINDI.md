# ORBIQUANT — ORIGINAL WEBSITE (VS CODE FIX)

Is full project me original 4-broker source + Angel One setup aur auto-token-refresh logic preserve kiya gaya hai. Original Bull, React design, market adapters aur contact URLs ko replace nahi kiya gaya.

## Sabse aasan: Ctrl + Shift + B

1. ZIP ko **Extract All** karo.
2. VS Code me **File > Open Folder > Orbiquant-Original-4Brokers** select karo (isi folder me `START_ORBIQUANT.py`, `frontend`, `backend` hain).
3. **Ctrl + Shift + B** dabao. Default task **Start Orbiquant Website (install + launch)** hai. Ye Python aur npm packages install karke backend + frontend start karta hai. Internet required hai.
4. Browser me terminal me printed URL kholo (normally http://127.0.0.1:5173). Terminal ko open rakho.
5. **Ctrl+C** se running website stop karo.

## Alternative terminal command

Project ROOT folder me `py -3 START_ORBIQUANT.py`.

### Agar `vite is not recognized` aaye

`Ctrl + Shift + B` ka default startup task use karo, direct `npm run build` nahi. Ya:

```powershell
cd .\frontend
npm install
npm run build
cd ..
py -3 START_ORBIQUANT.py
```

### Port 8000 already in use

Pehle purana Orbiquant process band karo. Kisi unrelated process ko bina check kiye force stop nahi karna.

### Angel One feed

Local broker streaming ke liye authorised SmartAPI API key, valid login/market-data permissions aur correct instrument tokens required hain. Yeh ZIP khud API Key nahi bana sakti, aur live-feed end-to-end broker test nahi hua. PIN/TOTP secrets kabhi chat ya GitHub me share mat karna. Public market-data redistribution licence alag chahiye.

### Contact links

Existing frontend contact buttons API `/api/public/config` ke URLs use karte hain:

- WhatsApp: https://wa.me/918103571528
- Telegram: https://t.me/Orbiquant

No real trading/orders enabled.
