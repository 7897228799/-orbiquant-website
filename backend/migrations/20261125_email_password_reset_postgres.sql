-- Apply once on PostgreSQL after a verified database backup.
-- Existing promo_users and promo_login_sessions are unchanged.
CREATE TABLE IF NOT EXISTS promo_password_reset_codes (
    user_id INTEGER PRIMARY KEY REFERENCES promo_users(id) ON DELETE CASCADE,
    code_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    resend_after TIMESTAMP NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    locked_until TIMESTAMP NULL
);
