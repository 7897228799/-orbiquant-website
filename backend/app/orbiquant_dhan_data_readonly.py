"""ORBIQUANT DhanHQ v2 read-only historical data client.

Only three whitelisted paths exist: profile, intraday, rollingoption.
No trade/order endpoints. No credential logging or storage.
Integrate with authenticated admin backend *after* reviewing its existing architecture.
"""
from __future__ import annotations
import json
import re
import urllib.error
import urllib.request
from datetime import datetime, date
from typing import Any

BASE = "https://api.dhan.co/v2"
_PATHS = {"/profile", "/charts/intraday", "/charts/rollingoption"}
_INTERVALS = {1, 5, 15, 25, 60}
_DATA_FIELDS = {"open", "high", "low", "close", "iv", "volume", "strike", "oi", "spot"}
_SEGMENTS = {"NSE_FNO", "BSE_FNO", "NSE_EQ", "BSE_EQ", "IDX_I"}
_INSTRUMENTS = {"INDEX", "EQUITY", "FUTIDX", "OPTIDX", "FUTSTK", "OPTSTK"}

class DhanDataError(RuntimeError):
    """Safe public error; never contains token, full response, or credentials."""

class DhanReadOnly:
    def __init__(self, access_token: str, *, timeout: int = 20):
        if not isinstance(access_token, str) or not access_token.strip():
            raise ValueError("Dhan access token is required (keep it on the server).")
        self.__token = access_token.strip()
        self.timeout = min(max(int(timeout), 5), 45)

    def _request(self, path: str, payload: dict[str, Any] | None = None) -> dict:
        if path not in _PATHS:
            raise ValueError("Unsupported read-only Dhan path")
        if (path == "/profile") != (payload is None):
            raise ValueError("Invalid request type")
        method = "GET" if payload is None else "POST"
        data = None if payload is None else json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            BASE + path, method=method, data=data,
            headers={"access-token": self.__token,
                     "Accept": "application/json",
                     "Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                body = resp.read(12_000_000)
        except urllib.error.HTTPError as err:
            # Deliberately avoid exposing response body; it may contain identifiers.
            raise DhanDataError("Dhan API returned HTTP %s" % err.code) from None
        except urllib.error.URLError:
            raise DhanDataError("Could not contact Dhan API") from None
        try:
            parsed = json.loads(body.decode("utf-8"))
        except (ValueError, UnicodeError):
            raise DhanDataError("Dhan returned an invalid JSON response") from None
        if not isinstance(parsed, dict):
            raise DhanDataError("Unexpected Dhan response format")
        return parsed

    def profile(self) -> dict:
        """Use to verify token validity and Data API subscription status."""
        return self._request("/profile")

    def intraday(self, *, security_id: str, exchange_segment: str, instrument: str,
                 interval: int, from_time: str, to_time: str, oi: bool = False) -> dict:
        """Fetch real OHLC data for an **active** instrument; max 90 days/call.

        Dates: 'YYYY-MM-DD HH:MM:SS' in exchange-local time.
        This is NOT a backtest and does not calculate or publish P&L.
        """
        _validate_id(security_id)
        _choice(exchange_segment, _SEGMENTS, "exchange segment")
        _choice(instrument, _INSTRUMENTS, "instrument")
        if type(interval) is not int or interval not in _INTERVALS:
            raise ValueError("Invalid intraday interval")
        start = datetime.strptime(from_time, "%Y-%m-%d %H:%M:%S")
        end = datetime.strptime(to_time, "%Y-%m-%d %H:%M:%S")
        days = (end - start).total_seconds() / 86400
        if not 0 < days <= 90:
            raise ValueError("Intraday date range must be greater than 0 and at most 90 days")
        payload = {"securityId": str(security_id), "exchangeSegment": exchange_segment,
                   "instrument": instrument, "interval": str(interval), "oi": bool(oi),
                   "fromDate": from_time, "toDate": to_time}
        return self._request("/charts/intraday", payload)

    def expired_options(self, *, security_id: str, exchange_segment: str,
                        expiry_flag: str, expiry_code: int, strike: str,
                        option_type: str, from_date: str, to_date: str,
                        interval: int = 1, required_data: list[str] | None = None) -> dict:
        """Get Dhan rolling historical expired-index-option data (max 30 days/call).

        This is ATM-relative data, not guaranteed to map 1:1 to an exact traded
        strike at historical time. That mapping must be verified by the backtest.
        Dates are YYYY-MM-DD, end-exclusive.
        """
        _validate_id(security_id)
        _choice(exchange_segment, {"NSE_FNO", "BSE_FNO"}, "F&O segment")
        _choice(expiry_flag, {"WEEK", "MONTH"}, "expiry flag")
        _choice(option_type, {"CALL", "PUT"}, "option type")
        if type(interval) is not int or interval not in _INTERVALS:
            raise ValueError("Invalid rolling option interval")
        if type(expiry_code) is not int or expiry_code not in (0, 1, 2, 3):
            raise ValueError("Invalid expiry code")
        if not isinstance(strike, str) or not re.fullmatch(r"ATM(?:[+-](?:[1-9]|10))?", strike):
            raise ValueError("Invalid ATM-relative strike")
        start = date.fromisoformat(from_date)
        end = date.fromisoformat(to_date)
        if not 0 < (end - start).days <= 30:
            raise ValueError("Rolling options date range must be 1-30 days")
        requested = required_data if required_data is not None else ["open", "high", "low", "close", "volume", "oi", "spot"]
        if not isinstance(requested, list) or not requested or any(not isinstance(f, str) or f not in _DATA_FIELDS for f in requested):
            raise ValueError("Invalid requested data fields")
        payload = {"exchangeSegment": exchange_segment, "interval": str(interval),
                   "securityId": str(security_id), "instrument": "OPTIDX",
                   "expiryFlag": expiry_flag, "expiryCode": expiry_code,
                   "strike": strike, "drvOptionType": option_type,
                   "requiredData": requested, "fromDate": from_date, "toDate": to_date}
        return self._request("/charts/rollingoption", payload)


def _validate_id(value: str) -> None:
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]{1,12}", value):
        raise ValueError("Use a validated Dhan security ID (digits only)")

def _choice(value: str, allowed: set, label: str) -> None:
    if not isinstance(value, str) or value not in allowed:
        raise ValueError("Invalid " + label)