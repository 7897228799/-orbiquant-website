# Angel One AB1012 fix

Angel One login requires X-MACAddress, X-ClientLocalIP and X-ClientPublicIP. Setup script now resolves them locally. Public IPv4 lookup uses api.ipify.org; if unavailable it asks you to enter the actual IPv4. No PIN/TOTP is stored.

1. Extract ZIP. Open Orbiquant-Original-4Brokers in VS Code.
2. Run `py -3 CONFIGURE_ANGEL_ONE_LOCAL.py` from its root.
3. Enter broker credentials only in local terminal.
4. After SUCCESS run `py -3 START_ORBIQUANT.py`.

This fixes missing headers, NOT broker static IP access controls. Hotspot public IP may not match registered static IP, so login could still fail. Never send API Key, PIN, TOTP, JWT or feed token in chat. Previously shared API key should be rotated.
