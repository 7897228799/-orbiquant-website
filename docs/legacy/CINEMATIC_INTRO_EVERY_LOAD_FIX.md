# Orbiquant cinematic intro — Every Load FIX

## What changed
- Fixed `SplashIntro` so the cinematic dark screen and Orbiquant logo animation appear on **every full website load**, including F5 / Ctrl+R / opening a new tab.
- Removed `sessionStorage` one-time gate (`orbiquant_splash_seen`).
- The splash exits automatically after approximately 2.25 seconds, revealing the homepage or the current page.
- Normal in-app clicks between React routes do **not** replay the splash; only full page loads do.
- Honors operating-system **Reduce Motion** accessibility settings (splash hidden when enabled).
- Existing login, user preferences, brokers, backend, original Bull and payment/trading-disabled behavior are unchanged.

## INSTALL — Windows (PATCH)
1. Stop your local frontend with Ctrl+C.
2. Back up `frontend/src/App.jsx` and `frontend/src/account.css` from your project.
3. Extract `Orbiquant-Cinematic-Intro-Every-Load-PATCH.zip`.
4. Copy its **frontend** folder into the root of your existing Orbiquant promotional project. Allow Windows to merge folders and replace the two matching files (do not delete the whole frontend folder).
5. Restart the frontend (`npm.cmd run dev` from its `frontend` directory) or use your `START_PROMO_WINDOWS.bat` script.
6. Open `http://localhost:5173` (use the port displayed by Vite). Press **F5** several times; logo splash should appear each time.

Note: If reduced-motion is enabled in Windows/browser accessibility preferences, splash is intentionally skipped.

## FULL PACKAGE
The FULL zip includes the unchanged promotional backend/frontend with the same intro fix; extract into a **new folder** rather than overwriting your old project.

This is a marketing site, not a live trading platform. Broker passwords and API tokens must not be placed on this promo website.
