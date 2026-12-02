# Orbiquant Premium UI Effects — Hindi Setup

Yeh public *advertisement website* hai. Isme Orbiquant ka **pehla original metallic Bull** retained hai; glass break ya video replace nahi kiya.

## UI animation

- Original Bull: gentle hover motion, rotating orange orbits, mouse par subtle parallax.
- Hero: heading aur Bull premium fade + slide entry.
- Scroll: market, features, subscription aur community cards enter hote samay smooth reveal.
- Cards: hover par pointer-follow glow, slight lift aur orange border.
- Nav: scroll progress orange line, animated link underline, mobile hamburger menu.
- Buttons: highlight shimmer, app popup with smooth intro.
- Accessible: `prefers-reduced-motion` setting respect hoti hai; keyboard focus visible.

## Sabse pehle kahan change karo

- Motion CSS: `frontend/src/promo.css` (section `Premium Motion UI`)
- Global hero motion: `frontend/src/components/Hero3D.css`
- Motion behavior: `frontend/src/components/PromoLanding.jsx` (`usePromoMotion`)
- Original Bull image: `frontend/src/assets/trading-bull-scene.webp`

## Necessary links

`ORBIQUANT_PLAY_STORE_URL`, `ORBIQUANT_WHATSAPP_CHANNEL_URL`, `ORBIQUANT_TELEGRAM_URL` env variables set karo. Real Google Play page publish nahi hui to “Coming Soon” aayega.

## Live quote reality

Real NSE/BSE public-display licensed data feed bina genuine live prices nahi aa sakti. TradingView external widget delayed ya unavailable ho sakta hai. Website real trades kabhi place nahi karti.

### Reference note

Yeh motion-first implementation pehle diye 14 screenshot-inspired Orbiquant style par based hai. Agar kisi specific video ya website ke EXACT motion match chahiye, reference URL/video dena hoga.
