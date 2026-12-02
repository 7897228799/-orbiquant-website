# Actual Play Store, WhatsApp aur Telegram links set karein

Render ke Environment Variables (Secrets) mein:
- `ORBIQUANT_PLAY_STORE_URL` = published Google Play listing ka actual URL (https://play.google.com/...)
- `ORBIQUANT_WHATSAPP_CHANNEL_URL` = actual WhatsApp channel link (https://www.whatsapp.com/channel/...)
- `ORBIQUANT_TELEGRAM_URL` = actual Telegram link (https://t.me/...)

Agar Play Store app publish nahi hua to Google Play CTA par clearly "Coming Soon" pop-up aata hai. Fake link nahi.

## Customer signup
- Promotional account ke liye `DATABASE_URL` persistent Neon PostgreSQL aur `JWT_SECRET` required hain.
- Contact checkbox blank by default hota hai. Sirf opt-in contacts export karein.
- Dashboard mein broker interest save hota hai, broker actual connect nahi hota.
- Public launch se pehle account recovery/email verification and privacy/legal contact policy set karein.
