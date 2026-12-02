"""ORBIQUANT unified, configuration-only broker catalog.

No broker credentials are accepted or stored by this module.
No market orders, authentication calls, or market data calls occur.
A broker being selected does NOT mean it is connected.
"""
from __future__ import annotations
from dataclasses import dataclass
from typing import Optional

@dataclass(frozen=True)
class BrokerSpec:
    id: str
    name: str
    credentials: tuple[str, ...]
    setup_url: str
    login_method: str
    renewal_note: str

BROKERS = (
    BrokerSpec('zerodha', 'Zerodha', ('api_key', 'api_secret'),
               'https://kite.trade/docs/connect/v3/user/',
               'Kite Connect redirect + request token exchange',
               'Access tokens normally expire at 6 AM the next day.'),
    BrokerSpec('angel-one', 'Angel One', ('api_key', 'client_code'),
               'https://smartapi.angelone.in/docs',
               'SmartAPI login with PIN/TOTP; JWT and refresh tokens',
               'Sessions expire; supported refresh/re-login is required.'),
    BrokerSpec('dhan', 'Dhan', ('client_id', 'api_key'),
               'https://dhanhq.co/docs/v2/authentication/',
               'DhanHQ consent flow or user-generated token',
               'Access tokens last up to 24 hours; approved renewal depends on flow.'),
    BrokerSpec('kotak-neo', 'Kotak Neo', ('consumer_key',),
               'https://www.kotakneo.com/support/what-are-the-changes-in-the-new-apis-is-there-a-migration-guide/',
               'TOTP login followed by MPIN validation',
               'Consumer key is separate from short-lived authenticated sessions.'),
)
BY_ID = {x.id:x for x in BROKERS}
ALLOWED_SYMBOLS = frozenset({'NIFTY','BANKNIFTY','SENSEX'})
PAPER_ONLY = True
ORDER_EXECUTION_ENABLED = False


def broker_catalog():
    """Safe metadata for a future authenticated admin UI; no tokens."""
    return [dict(id=x.id, name=x.name, setup_url=x.setup_url,
                 login_method=x.login_method, renewal_note=x.renewal_note,
                 status='NOT_CONNECTED', data_verified=False,
                 order_execution_enabled=False) for x in BROKERS]


def select_broker(broker_id: Optional[str]):
    """Validate the desired primary provider, not an authenticated connection."""
    if broker_id is None or broker_id == '':
        return None
    if broker_id not in BY_ID:
        raise ValueError('Unsupported broker')
    return broker_id


def historical_feed_ready(*, broker_id, session_valid, data_plan_valid, permitted):
    """Conservative gate: never imply history is available merely from selection."""
    select_broker(broker_id)
    return bool(broker_id and session_valid and data_plan_valid and permitted)


def validated_symbol(symbol):
    if symbol not in ALLOWED_SYMBOLS:
        raise ValueError('Unsupported instrument')
    return symbol