"""Offline tests for the Dhan read-only adapter (no API credentials needed)."""
import unittest
import sys
from pathlib import Path
from unittest.mock import patch, MagicMock
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
from orbiquant_dhan_data_readonly import DhanReadOnly

class TestReadOnly(unittest.TestCase):
    def setUp(self):
        self.client = DhanReadOnly("fake-test-token")

    def test_only_three_allowed_paths(self):
        with self.assertRaises(ValueError):
            self.client._request("/orders")

    def test_profile(self):
        response = MagicMock()
        response.__enter__.return_value.read.return_value = b'{"dataPlan":"Active"}'
        with patch("urllib.request.urlopen", return_value=response) as call:
            self.assertEqual(self.client.profile()["dataPlan"], "Active")
            req = call.call_args.args[0]
            self.assertEqual(req.get_method(), "GET")
            self.assertEqual(req.full_url, "https://api.dhan.co/v2/profile")

    def test_validate_historical_days(self):
        with self.assertRaises(ValueError):
            self.client.intraday(security_id="13", exchange_segment="NSE_FNO", instrument="OPTIDX", interval=5,
                                 from_time="2020-01-01 09:15:00", to_time="2020-05-01 15:30:00")

    def test_validate_strikes(self):
        with self.assertRaises(ValueError):
            self.client.expired_options(security_id="13", exchange_segment="NSE_FNO", expiry_flag="WEEK",
                                        expiry_code=0, strike="NOTATM", option_type="CALL",
                                        from_date="2026-11-01", to_date="2026-11-02")

if __name__ == "__main__":
    unittest.main()