-- Apply once to the existing PostgreSQL database, with a tested backup.
-- This adds nullable phone identifiers and a separate short-lived OTP challenge table.
-- Review in staging first; use Alembic for future tracked migrations.
ALTER TABLE promo_users ADD COLUMN IF NOT EXISTS phone VARCHAR(15);
CREATE UNIQUE INDEX IF NOT EXISTS ix_promo_users_phone ON promo_users(phone);
CREATE TABLE IF NOT EXISTS promo_phone_otp (
  id SERIAL PRIMARY KEY,
  phone VARCHAR(15) NOT NULL UNIQUE,
  code_hash VARCHAR(64) NOT NULL,
  purpose VARCHAR(12) NOT NULL DEFAULT 'login',
  user_id INTEGER,
  expires_at TIMESTAMP NOT NULL,
  resend_after TIMESTAMP NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS ix_promo_phone_otp_phone ON promo_phone_otp(phone);
