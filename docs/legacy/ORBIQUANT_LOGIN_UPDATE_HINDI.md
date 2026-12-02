# ORBIQUANT — WhatsApp, Telegram, Mobile OTP, Lockout, Bull Background

## Kya badla
- Community buttons par **WhatsApp** aur **Telegram** SVG icons with original working links.
- Login page ka existing bull artwork left hero ki full-width/full-height background cover mein; mobile viewport par subdued full-page artwork.
- Existing **email/password** login retained; **mobile + SMS OTP** alternate login method added.
- Existing accounts ko mobile se login karne se pehle **My Account -> Connect your mobile number -> Verify & Link** complete karna hoga. Number ko verification ke bina kisi account se nahi joda jata.
- Resend OTP after 60 seconds; 6-digit code expires in 5 minutes; after five wrong OTPs 15-minute lockout. Five wrong passwords also 15-minute lockout with live countdown on login UI.
- Account/session login state is stored server-side; client countdown alone is not security control.

## START — Windows VS Code
1. ZIP extract karne ke baad root folder `ORBIQUANT-UPDATED-SITE` VS Code mein kholo.
2. **Apni pehle se working** `backend/.env` ko private taur par naye folder ke `backend/.env` mein copy karo. ZIP mein user secrets nahi hain. NEVER copy `.env` into GitHub.
3. Agar port 8000 occupied ho, us purane VS Code server ke terminal mein `Ctrl+C` karo. Other processes forcibly kill mat karo.
4. Run: `py -3 START_ORBIQUANT.py`. Launcher se dikhaya gaya frontend URL use karo.
5. Login `/login` par **Email + Password** aur **Mobile + OTP** tabs dekho.

## SMS OTP actually send karne ke liye required
**SMS provider bina setup ke mobile OTP disabled rahega.** Fake OTP, fake send response ya development shortcut include nahi hai.

AWS SNS par transactional SMS sender permissions, Indian DLT registration (where applicable), approved sender ID/templates, sending limits, permitted regions and billing verify karo. Production API service ke IAM role ko minimum required `sns:Publish` permissions do. IAM access keys frontend mein ya code mein na rakho.

Server-side `backend/.env`:
```
OTP_SMS_PROVIDER=aws_sns
AWS_REGION=ap-south-1
JWT_SECRET=<generate-long-cryptographic-secret-and-keep-stable>
```

`JWT_SECRET` ke value ko `<>` placeholder ki tarah mat rakhna. Development mein auto secret restart hone par old sessions/OTPs invalid ho jate hain. Production mein strong stable secret zaroori hai.

**Registration:** Email/password se account create karo, My Account page mein phone link karo, SMS OTP verify karo. Uske baad mobile login work karega. New mobile link existing number ya unverified number hijacking se protected rahega.

## Existing PostgreSQL migration
Production PostgreSQL mein existing tables hone par deployment **se pehle** `backend/migrations/20261103_phone_otp_postgres.sql` ko staging par test karke apply karo. Production DB change se pehle backup lo. Current code ke `create_all()` ko long-term Alembic migrations se replace karna recommended hai.

## Safety/production gap
This is an **updated promotional website**, not a complete 1,000-user production-approved auth service. For internet-facing OTP service, implement distributed rate limits (Redis), WAF/CAPTCHA, audit logs, SMS abuse/spend caps, DLT template support, CSRF controls, request synchronization for concurrent attempts, and load testing. OTP SMS may incur provider charges. Public broker-data streaming still requires proper entitlements.

## Windows Smart App Control
**Do not turn off Smart App Control.** If SQLAlchemy compiled `_util_cy` is blocked, install a supported pure-Python SQLAlchemy build into `backend/.venv` from its source package with `DISABLE_SQLALCHEMY_CEXT=1`, then restart. Keep the app's installed SQLAlchemy version pinned; see existing troubleshooting messages.
