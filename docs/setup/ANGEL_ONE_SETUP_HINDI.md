# Orbiquant original website — Angel One owner-only live market setup

1. Angel SmartAPI official portal https://smartapi.angelone.in/ par existing trading account se login karke API app banao. API key, redirect/IP requirements account-specific hain. API creation automatic nahi ho sakti.
2. Windows VS Code mein **project root** kholo jisme START_ORBIQUANT.py aur CONFIGURE_ANGEL_ONE_LOCAL.py hain.
3. Terminal mein `py -3 START_ORBIQUANT.py` ek baar chala kar backend requirements install hone do. Phir Ctrl+C se stop karo.
4. `py -3 CONFIGURE_ANGEL_ONE_LOCAL.py` chalao. API key aur client code enter karo. Current official Angel instrument master se NIFTY 50, BANKNIFTY, SENSEX ke **index** tokens enter karo; guess mat karo. PIN aur authenticator app se CURRENT 6-digit TOTP prompt par enter karo. Ye PIN/TOTP save nahi honge. Sirf broker issued JWT + feed token `backend/.env` mein local machine par saved honge.
5. `py -3 START_ORBIQUANT.py` phir chalao, website par login karke `/markets` kholo, Angel One select karo. Browser pe tick status show hoga; broker ke packets par price update hoga. Koi mock/live fake values nahi.
6. JWT expires: setup script dubara chalakar current PIN/TOTP se naya session lo, server restart karo.

NOTE: private owner localhost feed only. Production par market endpoints disable. Public market-data redistribution needs exchange permissions. Tick arrival broker dependent hai; guaranteed 1ms refresh nahi. Market closed ho to new prices nahi milenge. SENSEX subscription account BSE entitlement par dependent hai. Real trading/orders disabled. Existing Motilal snapshot connector untouched.

Troubleshooting: API key ka matlab session nahi. If script can't login: verify credentials, TOTP time sync, Angel IP restrictions, developer app status. If feed connected but no price: verify current NSE_CM / BSE_CM index tokens (not futures/option tokens), trading hours, entitlement.

Do not share PIN/TOTP/JWT/API Key in screenshots or chat; never upload `backend/.env` to GitHub.
