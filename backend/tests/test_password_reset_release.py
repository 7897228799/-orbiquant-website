"""Run in a fresh process using a disposable SQLite DB. No real emails sent."""
import os
import sys
import tempfile
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

project = Path(sys.argv[1]).resolve()
backend = project / 'backend'
sys.path.insert(0, str(backend))
fd, database = tempfile.mkstemp(suffix='.sqlite3')
os.close(fd)
os.environ.update({
    'APP_ENV': 'development',
    'DATABASE_URL': 'sqlite:///' + database.replace('\\', '/'),
    'JWT_SECRET': 'test-only-40-character-server-secret-1234567890',
    'RESEND_API_KEY': 'STUB-NO-HTTP-CALL',
    'PASSWORD_RESET_FROM': 'ORBIQUANT <no-reply@orbiquant.in>',
})

try:
    from app.promo_main import app
    from app.password_reset import PasswordResetCode
    from app.leads import DB, User, LoginSession, now
    from datetime import timedelta
    from sqlalchemy import select

    sent = []
    with patch('app.password_reset.send_reset_email', side_effect=lambda email,code: sent.append((email,code))):
        with TestClient(app) as client:
            r = client.post('/api/auth/register', json={
                'email':'qa@example.test', 'name':'QA Tester', 'phone':'9876543210',
                'password':'OldPassword#1234', 'contact_opt_in':False
            })
            assert r.status_code == 201, r.text
            old_session_cookie = client.cookies.get('orbiquant_promo_session')
            r = client.post('/api/auth/password/request-reset', json={'email':'unknown@example.test'})
            assert r.status_code == 200, r.text
            assert sent == []
            r = client.post('/api/auth/password/request-reset', json={'email':'qa@example.test'})
            assert r.status_code == 200, r.text
            assert len(sent) == 1
            code=sent[0][1]
            with DB() as db:
                row=db.scalar(select(PasswordResetCode))
                assert row is not None and row.code_hash != code
            r = client.post('/api/auth/password/request-reset', json={'email':'qa@example.test'})
            assert r.status_code == 200 and len(sent)==1, 'Resend cooldown not enforced'
            bad = client.post('/api/auth/password/confirm-reset', json={
                'email':'qa@example.test','code':'000000' if code != '000000' else '999999',
                'new_password':'NewPassword#6789'
            })
            assert bad.status_code == 400, bad.text
            ok = client.post('/api/auth/password/confirm-reset', json={
                'email':'qa@example.test','code':code,'new_password':'NewPassword#6789'
            })
            assert ok.status_code == 200, ok.text
            replay = client.post('/api/auth/password/confirm-reset', json={
                'email':'qa@example.test','code':code,'new_password':'AnotherPassword#001'
            })
            assert replay.status_code == 400
            with DB() as db:
                assert db.scalar(select(PasswordResetCode)) is None
                assert not db.scalars(select(LoginSession)).all(), 'Old sessions not revoked'
            old = client.post('/api/auth/login', json={'email':'qa@example.test','password':'OldPassword#1234'})
            assert old.status_code == 401
            new = client.post('/api/auth/login', json={'email':'qa@example.test','password':'NewPassword#6789'})
            assert new.status_code == 200, new.text
            print('PASS: OTP request, generic response, cooldown, secure digest, wrong code, reset, single-use, session revoke, new login')
finally:
    try: os.unlink(database)
    except OSError: pass
