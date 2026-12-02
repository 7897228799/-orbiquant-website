"""Read-only connectivity probe. No trade endpoints, no token prints or saves."""
from __future__ import annotations
import os
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
from orbiquant_dhan_data_readonly import DhanReadOnly, DhanDataError

def main() -> int:
    token = os.getenv("ORBIQUANT_DHAN_TOKEN", "")
    expected_client_id = os.getenv("ORBIQUANT_DHAN_CLIENT_ID", "").strip()
    if not token:
        print("No temporary access token provided. Nothing was connected.")
        return 2
    try:
        profile = DhanReadOnly(token).profile()
    except (DhanDataError, ValueError) as e:
        print("Connection check failed: " + str(e))
        return 1
    returned = str(profile.get("dhanClientId", ""))
    if expected_client_id and expected_client_id != returned:
        print("Connection rejected: Dhan account ID does not match.")
        return 1
    print("Dhan profile verified (read-only).")
    print("Data API plan: " + str(profile.get("dataPlan", "Unknown")))
    print("Token validity: " + str(profile.get("tokenValidity", "Unknown")))
    print("Data validity: " + str(profile.get("dataValidity", "Unknown")))
    print("No tokens were saved; no orders were sent.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())