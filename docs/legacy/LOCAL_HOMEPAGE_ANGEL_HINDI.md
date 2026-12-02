# Original Orbiquant: homepage par Angel One private ticks

Website localhost par frontend homepage ke existing 3 market cards `/api/local/angel/stream` se prices receive karte hain. Market Explorer bhi isi route ka use karta hai. Nae ticks par price update hota hai; 90 seconds tak tick nahi aata to last value STALE label ke saath dikh sakti hai. Blank cards ke liye source feed status check karein.

## Run

1. Project `Orbiquant-Original-4Brokers` folder VS Code mein kholkar `backend/.env` existing successful login waale project se **locally** copy karein. `.env` ZIP mein nahi hai.
2. Old backend (port 8000) band karein aur `py -3 START_ORBIQUANT.py` run karein.
3. `http://127.0.0.1:5173` par homepage ke Market Watch cards dekhein.
4. `/markets` page par Angel One WebSocket status check karein. No ticks after 15:30 IST or on holidays is normal.
5. Check config: `py -3 CHECK_LOCAL_MARKET.py`.

## Important

Real quotes broker-side successful session, authorised subscriptions and working network par depend karte hain. Code/ZIP mein koi API credentials, market prices ya token nahi rakhe gaye hain. Public hosting par personal Angel feed intentionally disabled hai. Public distribution ke liye licensed feed chahiye.
