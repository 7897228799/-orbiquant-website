"""Orbiquant localhost diagnostics. Does not display or transmit secrets."""
from pathlib import Path
from urllib.request import urlopen
from urllib.error import URLError

root = Path(__file__).resolve().parent
config = root / 'backend' / '.env'
print('ORBIQUANT LOCAL DIAGNOSTIC')
print('Project:', root)
if not config.exists():
    print('CONFIG: backend/.env missing. Run CONFIGURE_ANGEL_ONE_LOCAL.py on this specific project folder.')
else:
    keys = {}
    for line in config.read_text(encoding='utf-8-sig').splitlines():
        if '=' in line and not line.strip().startswith('#'):
            k, v = line.split('=', 1)
            keys[k.strip()] = v.strip()
    required = ['LOCAL_PRIVATE_QUOTES_ENABLED', 'LOCAL_ANGEL_API_KEY', 'LOCAL_ANGEL_CLIENT_CODE', 'LOCAL_ANGEL_ACCESS_TOKEN', 'LOCAL_ANGEL_FEED_TOKEN', 'LOCAL_ANGEL_NIFTY_TOKEN', 'LOCAL_ANGEL_BANKNIFTY_TOKEN', 'LOCAL_ANGEL_SENSEX_TOKEN']
    for k in required:
        value = keys.get(k, '')
        print(k, 'OK' if (value and (k != 'LOCAL_PRIVATE_QUOTES_ENABLED' or value.lower() == 'true')) else 'MISSING / DISABLED')
for port, url in [(8000, 'http://127.0.0.1:8000/api/health'), (5173, 'http://127.0.0.1:5173/')]:
    try:
        with urlopen(url, timeout=3) as r:
            print('PORT', port, 'HTTP', r.status)
    except (URLError, TimeoutError, OSError) as e:
        print('PORT', port, 'NOT REACHABLE:', str(e)[:120])
print('Market hours: NSE/BSE normal equity session generally 09:15-15:30 IST on trading days. Out-of-hours ticks may be absent.')
print('Open http://127.0.0.1:5173/markets and check Angel One WebSocket status.')
