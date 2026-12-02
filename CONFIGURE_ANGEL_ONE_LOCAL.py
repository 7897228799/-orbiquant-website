"""Local owner-only Angel SmartAPI onboarding. Never put PIN/TOTP in files."""
from pathlib import Path
from getpass import getpass
import os
import sys
import json
import urllib.request
import urllib.error
import re
import socket
import uuid
import ipaddress

ROOT=Path(__file__).resolve().parent
ENV=ROOT/'backend'/'.env'

def save(values):
    existing=ENV.read_text(encoding='utf-8').splitlines() if ENV.exists() else []
    keys=set(values)
    remaining=[line for line in existing if not (line.partition('=')[0].strip() in keys and '=' in line and not line.lstrip().startswith('#'))]
    ENV.write_text('\n'.join(remaining+['','# Angel One local private session']+[f'{k}={v}' for k,v in values.items()])+'\n',encoding='utf-8')
    if os.name!='nt': ENV.chmod(0o600)


def ask(label, previous=''):
    value=input(f'{label}'+(' [Enter to keep previous]' if previous else '')+': ').strip()
    return value or previous


def safe_broker_error(body):
    """Only broker's bounded error code/message, never echo credentials or raw response."""
    try:
        response=json.loads(body.decode('utf-8','replace'))
        if not isinstance(response,dict):return 'No structured broker error'
        code=str(response.get('errorcode') or response.get('errorCode') or '')[:32]
        message=str(response.get('message') or '')[:220]
        # Avoid echoing unexpectedly reflected keys/session data
        if re.search(r'(?i)(token|secret|password|totp|jwt|apikey|api.key|pin\s*[:=])',message):
            message='Broker response redacted; see error code'
        return f'Broker code: {code or "not supplied"}; message: {message or "not supplied"}'
    except (ValueError,TypeError,AttributeError):
        return 'No readable broker error message'


def angel_network_headers():
    """Resolve actual device address information; never fabricate network identifiers."""
    mac_int = uuid.getnode()
    mac = ':'.join(f'{(mac_int >> shift) & 255:02x}' for shift in (40,32,24,16,8,0))
    # On Windows uuid.getnode normally reads the current network adapter MAC.
    if (mac_int >> 40) & 3 == 3:
        print('WARNING: Could not confidently identify physical MAC; verify before login.')
    local_ip = None
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(('1.1.1.1', 53))  # determine local route, sends no datagram
            local_ip = sock.getsockname()[0]
    except OSError:
        pass
    if not local_ip:
        local_ip = input('Local IPv4 (from ipconfig): ').strip()
    ipaddress.IPv4Address(local_ip)
    try:
        with urllib.request.urlopen('https://api.ipify.org', timeout=8) as r:
            public_ip = r.read(80).decode().strip()
        if not ipaddress.IPv4Address(public_ip).is_global:
            raise ValueError('Public IP not global')
    except (urllib.error.URLError, TimeoutError, OSError, ValueError):
        public_ip = input('Public IPv4 (verify from trusted source): ').strip()
        if not ipaddress.IPv4Address(public_ip).is_global:
            raise ValueError('A real public IPv4 address is required')
    print('Angel login headers prepared for local network and public IPv4 (not saved).')
    return {'X-ClientLocalIP': local_ip, 'X-ClientPublicIP': public_ip, 'X-MACAddress': mac}


def main():
    print('ORBIQUANT | Angel One LOCAL setup | Market quotes only')
    print('First create a Trading API app on https://smartapi.angelone.in/ .')
    print('Never put PIN/TOTP in .env, GitHub or chats. This tool asks only during login.')
    existing={}
    if ENV.exists():
        for line in ENV.read_text(encoding='utf-8').splitlines():
            k,sep,v=line.partition('=')
            if sep: existing[k.strip()]=v.strip()
    key=ask('SmartAPI API Key',existing.get('LOCAL_ANGEL_API_KEY',''))
    code=ask('Angel client code',existing.get('LOCAL_ANGEL_CLIENT_CODE',''))
    if not key or not code: raise ValueError('API Key and client code required')
    tokens={}
    for name in ('NIFTY','BANKNIFTY','SENSEX'):
        tokens[name]=ask(f'{name} index symbol token from current Angel instrument master',existing.get(f'LOCAL_ANGEL_{name}_TOKEN',''))
        if tokens[name] and not tokens[name].isdigit(): raise ValueError(f'{name} token must be numeric')
    if not any(tokens.values()): raise ValueError('At least one verified index token is required')
    pin=getpass('Angel PIN (hidden, NOT saved): ').strip()
    totp=getpass('Current 6-digit authenticator TOTP (hidden, NOT saved): ').strip()
    if not pin or not (len(totp)==6 and totp.isdigit()):raise ValueError('PIN / current 6-digit TOTP required')
    headers={'Accept':'application/json','Content-Type':'application/json','X-PrivateKey':key,'X-UserType':'USER','X-SourceID':'WEB'}
    headers.update(angel_network_headers())
    print('Requesting official Angel session (one attempt only) ...')
    try:
        request=urllib.request.Request(
            'https://apiconnect.angelone.in/rest/auth/angelbroking/user/v1/loginByPassword',
            data=json.dumps({'clientcode':code,'password':pin,'totp':totp}).encode('utf-8'),
            headers=headers,method='POST')
        with urllib.request.urlopen(request,timeout=20) as response:
            payload=json.loads(response.read(100000))
    except urllib.error.HTTPError as exc:
        body=exc.read(8192)
        raise RuntimeError(f'Angel HTTP {exc.code}. {safe_broker_error(body)}') from None
    except urllib.error.URLError as exc:
        raise RuntimeError(f'Network/DNS/connection failure: {str(exc.reason)[:140]}') from None
    except (TimeoutError, OSError) as exc:
        raise RuntimeError(f'Network/timeout failure: {type(exc).__name__}') from None
    except ValueError:
        raise RuntimeError('Angel returned invalid JSON response') from None
    finally:
        pin=totp=None
    if not isinstance(payload,dict): raise RuntimeError('Angel returned unexpected response format')
    data=payload.get('data') or {}
    if not isinstance(data,dict): data={}
    jwt=data.get('jwtToken'); feed=data.get('feedToken')
    if payload.get('status') is not True or not jwt or not feed:
        raise RuntimeError('Angel login rejected. '+safe_broker_error(json.dumps(payload).encode('utf-8')))
    save({'APP_ENV':'development','LOCAL_PRIVATE_QUOTES_ENABLED':'true','PUBLIC_MARKET_DISPLAY_AUTHORIZED':'false','LIVE_ORDERS_ENABLED':'false',
          'LOCAL_ANGEL_API_KEY':key,'LOCAL_ANGEL_CLIENT_CODE':code,'LOCAL_ANGEL_ACCESS_TOKEN':jwt,'LOCAL_ANGEL_FEED_TOKEN':feed,'LOCAL_ANGEL_REFRESH_TOKEN':data.get('refreshToken',''),
          **{f'LOCAL_ANGEL_{name}_TOKEN':value for name,value in tokens.items()}})
    print('SUCCESS: Session saved to backend/.env (NOT in frontend). Restart Orbiquant and open Market Explorer.')
    print('Auto refresh is broker-dependent. After daily expiry a fresh TOTP login may be required.')

if __name__=='__main__':
    try: main()
    except (KeyboardInterrupt,EOFError): print('\nCancelled.');sys.exit(1)
    except Exception as ex: print('SETUP ERROR:',ex);sys.exit(1)
