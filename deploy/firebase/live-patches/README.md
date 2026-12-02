# Live-only Firebase patches

These four files are currently served by Firebase Hosting at `https://orbiquant.in/`.
They are **not** imported by the Vite build. The deployed `index.html` loads them through
extra `<script>` / `<link>` tags that exist only in the hosted copy.

They are kept here so the repository shows every file that the live site actually executes.

| File | Effect on the live site |
|---|---|
| `orbiquant-company-cin.js` | Adds a `CIN: U62013MP2026PTC088579` line to any footer that does not already contain it. |
| `orbiquant-label-update.js` | Rewrites the old replay disclaimer and blanks a standalone "Coming soon." text node. |
| `oq-remove-preview-banner-v1.js` | Hides the old "Official App … Website Preview Only" banner. |
| `oq-exact-banner-fix-v3.css` | Hides the middle dot in `.promo-top-strip`. |

## Rules

- Do not delete these files while the hosted `index.html` still references them.
- Do not add them to `frontend/index.html` unless the goal is to make the Vite build
  reproduce the current live patches exactly.
- The current React source already includes the company CIN in its own footers, so the
  CIN patch is a no-op on a fresh build.

See `docs/LIVE_DEPLOYMENT.md` for the full deployment picture.
