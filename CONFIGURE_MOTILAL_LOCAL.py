"""Local-only setup for Motilal Oswal market quotes. No order/trade APIs are used.

Run from VS Code terminal: py CONFIGURE_MOTILAL_LOCAL.py
Never commit backend/.env to GitHub. Do not paste credentials in chats.
"""
from getpass import getpass
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ENV = ROOT / 'backend' / '.env'
QUESTIONS = (
    ('LOCAL_MOTILAL_API_KEY', 'Motilal API Key (MO developer portal)'),
    ('LOCAL_MOTILAL_API_SECRET', 'Motilal API Secret'),
    ('LOCAL_MOTILAL_CLIENT_ID', 'Motilal Client ID / vendorinfo'),
    ('LOCAL_MOTILAL_AUTH_TOKEN', 'Authorisation token from official login'),
    ('LOCAL_MOTILAL_ACCESS_TOKEN', 'Access token from official getaccesstoken API'),
    ('LOCAL_MOTILAL_PUBLIC_IP', 'Client public IP address, as registered/accepted by broker'),
    ('LOCAL_MOTILAL_LOCAL_IP', 'Client local network IP address'),
    ('LOCAL_MOTILAL_MAC', 'Client MAC address'),
)

def main():
    print('\nORBIQUANT LOCAL — MOTILAL READ-ONLY FEED CONFIG')
    print('Official portal: https://invest.motilaloswal.com/moAPI/')
    print('Only use tokens from your own account. Secrets are hidden while typing.')
    print('If you do not yet have API access, close this and register via the broker portal.\n')
    if input('Continue configuration? type YES: ').strip().upper() != 'YES':
        print('No files modified.'); return
    values={}
    for key,prompt in QUESTIONS:
        value=getpass(f'{prompt} (hidden): ').strip()
        if not value:
            print(f'{key} missing — no changes written.'); return
        if '\n' in value or '\r' in value:
            print('Invalid newline in value.'); return
        values[key]=value
    values.update({'APP_ENV':'development','LOCAL_PRIVATE_QUOTES_ENABLED':'true',
                   'LIVE_ORDERS_ENABLED':'false','PUBLIC_MARKET_DISPLAY_AUTHORIZED':'false'})
    old=ENV.read_text(encoding='utf-8') if ENV.exists() else ''
    lines=[]
    for line in old.splitlines():
        if '=' in line and not line.lstrip().startswith('#') and line.partition('=')[0].strip() in values:
            continue
        lines.append(line)
    lines += ['','# Local-only Motilal read-only market connector'] + [f'{key}={val}' for key,val in values.items()]
    ENV.write_text('\n'.join(lines)+'\n',encoding='utf-8')
    try: ENV.chmod(0o600)
    except OSError: pass
    print('\nSaved privately in backend/.env. Restart backend, open /markets, select Motilal Oswal.')
    print('Token expires according to broker rules; do not share .env or upload it to GitHub.')

if __name__=='__main__': main()
