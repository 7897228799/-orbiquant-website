"""Email-only password recovery for promotional accounts.

Email provider credentials are server-side; codes are single-use, short-lived,
and stored as keyed digests. No reset endpoint signs the user in.
"""
import hashlib
import hmac
import os
import re
import secrets
from datetime import datetime, timedelta

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import DateTime, ForeignKey, Integer, String, select, text
from sqlalchemy.orm import Mapped, Session, mapped_column

from .leads import (
    Base, DB_URL, IS_PROD, LoginSession, SECRET, User,
    check_origin, engine, get_db, now, ph, throttle,
)

router = APIRouter(prefix='/api/auth/password', tags=['account-recovery'])

class PasswordResetCode(Base):
    __tablename__ = 'promo_password_reset_codes'
    user_id: Mapped[int] = mapped_column(
        ForeignKey('promo_users.id', ondelete='CASCADE'), primary_key=True
    )
    code_hash: Mapped[str] = mapped_column(String(64), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    resend_after: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    attempts: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

# SQLite is only for local development. Production PostgreSQL is migrated using
# backend/migrations/20261125_email_password_reset_postgres.sql before release.
if not IS_PROD and DB_URL.startswith('sqlite:'):
    Base.metadata.create_all(engine, tables=[PasswordResetCode.__table__], checkfirst=True)
elif IS_PROD and engine.dialect.name == 'postgresql' and os.getenv('PASSWORD_RESET_AUTO_MIGRATE') == '1':
    # Operator opt-in only after database backup. Serialize the additive migration.
    with engine.begin() as conn:
        conn.execute(text('SELECT pg_advisory_xact_lock(7616251125)'))
        Base.metadata.create_all(conn, tables=[PasswordResetCode.__table__], checkfirst=True)


class RequestReset(BaseModel):
    email: str = Field(min_length=5, max_length=254)

class ConfirmReset(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    code: str = Field(pattern=r'^\d{6}$')
    new_password: str = Field(min_length=10, max_length=200)

GENERIC_MESSAGE = 'If this email is registered and delivery is available, a reset code will arrive shortly.'


def normalize_email(email: str) -> str:
    email = email.strip().lower()
    if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+', email):
        raise HTTPException(422, 'Enter a valid email address.')
    return email


def otp_digest(user_id: int, code: str) -> str:
    # Keyed digest: 6-digit codes should never be stored as plain hashes.
    payload = f'orbiquant:password-reset:{user_id}:{code}'.encode('utf-8')
    return hmac.new(SECRET.encode('utf-8'), payload, hashlib.sha256).hexdigest()


def ensure_email_ready():
    # The sending domain must be verified at the email provider; the key belongs
    # only in Render/server secrets, NEVER in frontend source or git.
    if not (os.getenv('RESEND_API_KEY', '').strip() and os.getenv('PASSWORD_RESET_FROM', '').strip()):
        raise HTTPException(503, 'Password reset email is not configured yet. Please contact support.')


def send_reset_email(destination: str, code: str) -> None:
    ensure_email_ready()
    payload = {
        'from': os.environ['PASSWORD_RESET_FROM'],
        'to': [destination],
        'subject': 'ORBIQUANT password reset code',
        'text': (
            f'Your ORBIQUANT password reset code is {code}.\n'
            'It expires in 10 minutes. Do not share this code.\n'
            'If you did not request a reset, you can ignore this email.'
        ),
    }
    try:
        with httpx.Client(timeout=10) as client:
            response = client.post(
                'https://api.resend.com/emails',
                headers={
                    'Authorization': 'Bearer ' + os.environ['RESEND_API_KEY'],
                    'Content-Type': 'application/json',
                },
                json=payload,
            )
            response.raise_for_status()
    except (httpx.HTTPError, ValueError):
        # Do not echo provider response/token into logs or browser.
        raise HTTPException(503, 'Email could not be sent right now. Please try again later.')


@router.get('/status')
def recovery_status(db: Session = Depends(get_db)):
    ensure_email_ready()
    try:
        db.execute(select(PasswordResetCode.user_id).limit(1))
    except Exception:
        raise HTTPException(503, 'Password recovery is not ready.')
    return {'ready': True, 'version': 'email-otp-v4'}


@router.post('/request-reset')
def request_reset(body: RequestReset, request: Request, db: Session = Depends(get_db)):
    check_origin(request)
    throttle(request, 'password-reset-request', 5, 600)
    ensure_email_ready()
    email = normalize_email(body.email)
    user = db.scalar(select(User).where(User.email == email).with_for_update())
    # Same success response for known and unknown accounts.
    if user is None:
        return {'message': GENERIC_MESSAGE, 'resend_after_seconds': 60}
    current = now()
    record = db.get(PasswordResetCode, user.id)
    if record and (
        (record.locked_until and record.locked_until > current)
        or record.resend_after > current
    ):
        return {'message': GENERIC_MESSAGE, 'resend_after_seconds': 60}
    code = f'{secrets.randbelow(1000000):06d}'
    # Do not change the DB until real delivery is accepted by the provider.
    try:
        send_reset_email(user.email, code)
    except HTTPException as exc:
        # Preserve the same user-visible response for known/unknown accounts.
        # No code is issued in the database when delivery fails.
        if exc.status_code == 503:
            return {'message': GENERIC_MESSAGE, 'resend_after_seconds': 60}
        raise
    if record is None:
        record = PasswordResetCode(user_id=user.id)
    record.code_hash = otp_digest(user.id, code)
    record.expires_at = current + timedelta(minutes=10)
    record.resend_after = current + timedelta(seconds=60)
    record.attempts = 0
    record.locked_until = None
    db.add(record)
    db.commit()
    return {'message': GENERIC_MESSAGE, 'resend_after_seconds': 60}


@router.post('/confirm-reset')
def confirm_reset(body: ConfirmReset, request: Request, db: Session = Depends(get_db)):
    check_origin(request)
    throttle(request, 'password-reset-confirm', 15, 600)
    email = normalize_email(body.email)
    user = db.scalar(select(User).where(User.email == email).with_for_update())
    # We deliberately do not identify which part failed.
    if user is None:
        raise HTTPException(400, 'Invalid or expired reset code.')
    current = now()
    record = db.get(PasswordResetCode, user.id)
    if record is None or record.expires_at <= current:
        raise HTTPException(400, 'Invalid or expired reset code.')
    if record.locked_until and record.locked_until > current:
        raise HTTPException(429, 'Too many attempts. Request a new code later.')
    if not hmac.compare_digest(record.code_hash, otp_digest(user.id, body.code)):
        record.attempts += 1
        if record.attempts >= 5:
            record.locked_until = current + timedelta(minutes=15)
        db.commit()
        raise HTTPException(400, 'Invalid or expired reset code.')
    # After a successful reset, revoke ALL old login sessions, including other
    # browsers/devices, and do not create a new session until explicit login.
    user.password_hash = ph.hash(body.new_password)
    user.failed_login_attempts = 0
    user.locked_until = None
    for session in db.scalars(select(LoginSession).where(LoginSession.user_id == user.id)).all():
        db.delete(session)
    db.delete(record)
    db.commit()
    return {'message': 'Password updated successfully. Please sign in with the new password.'}
