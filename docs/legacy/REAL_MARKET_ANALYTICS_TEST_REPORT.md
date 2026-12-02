# Orbiquant — Real Data Integration Test Report

## Checked locally
- Backend Python source compilation: pass.
- Frontend JS/JSX files (7) TypeScript parser syntax check: 0 errors.
- FastAPI test client: register, authenticated performance access, CSV import, validation rejection, persistence, deletion/account removal: pass.
- Local-only API rejects unauthorised access by default: pass.
- Read-only market normalizer returns only supplied values; missing symbols remain empty: pass.
- Live trading endpoint is absent from promo backend: pass.

## Not verified
- Real broker quote retrieval from Angel One/Zerodha/Dhan/Motilal: no official user tokens, current symbol mapping, or market entitlements supplied. End-to-end real feed NOT verified.
- Full Vite production bundle: unavailable due to no installed frontend dependencies in this execution environment. Source JSX syntax checked, not browser compiled.
- End-to-end Neon/Render deployment: not executed.
- Broker-imported CSV is **user-provided data**, not an independent broker-verified or audited performance report.
- Motilal index LTP requires valid metadata/official index codes and may need account-specific adapter refinements.

## Safety
- Never includes API keys or trading credentials in project files.
- Local broker feed disabled by default and blocked in production.
- Public web does not redistribute a user's personal broker quotes.
- No real order submission or payment collection is implemented in this build.
