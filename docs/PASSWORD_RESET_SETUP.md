# ORBIQUANT — Forgot Password via email OTP

## What this patch does

- `/forgot-password` page: registered email → six-digit OTP → new password → normal login.
- `POST /api/auth/password/request-reset` and `POST /api/auth/password/confirm-reset`.
- Server-side 10-minute expiry, 60-second resend cooldown, five failed code attempts, keyed digest; one-time use.
- Existing sessions are invalidated after success; user must sign in again.
- Uniform request response so strangers cannot check whether an email is registered.

## Production prerequisites (must be done before enabling public reset)

1. **Verify your sending domain `orbiquant.in`** with Resend (or replace the email sender with your approved provider). Configure DNS records exactly as provided by the email provider.
2. Add these **Render backend environment variables**, not to GitHub or Vite:
   - `RESEND_API_KEY` — provider secret; never send it in chat or browser.
   - `PASSWORD_RESET_FROM` — e.g. `ORBIQUANT <no-reply@orbiquant.in>` (only after domain verification).
3. Ensure the existing `JWT_SECRET`, `DATABASE_URL` and `APP_ENV=production` remain unchanged.
4. Back up PostgreSQL, then apply `backend/migrations/20261125_email_password_reset_postgres.sql` exactly once.
5. Deploy **backend first** and confirm both endpoint routes work, then deploy frontend. A frontend-only deploy would show a reset form that cannot send email.
6. Test with your own registered **test** account: request an email, try wrong code, correct code, check old password is rejected and new password works. Verify other sessions are logged out.

**Important:** The provided project ZIP was older than your latest Windows project. The installer refuses to overwrite unknown routes or custom reset flows. It does not automatically deploy or apply production DB migrations. This is deliberate to protect real accounts.

## Abuse protection before wider launch

A database-wide per-account resend cooldown is included. The existing IP throttle is in-memory and per-instance; add a shared rate limiter (Redis/edge WAF) and CAPTCHA if public traffic grows. Monitor failed attempts without logging OTPs/passwords. Avoid allowing account reset requests to cause repeated email flooding.

## V4 release
The Render Dockerfile runs the password-reset integration test on Linux with a disposable SQLite database before building the runtime image. Set PASSWORD_RESET_AUTO_MIGRATE=1 only after taking a production PostgreSQL backup, to create only the new reset table. The public /api/auth/password/status route checks configuration and schema, not email delivery.
