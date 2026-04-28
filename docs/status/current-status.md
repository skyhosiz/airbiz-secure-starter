# Current Project Status

Updated: 2026-04-28

## Current Checkpoint
- Latest verified checkpoint: [COMPLETED] API-only login/session foundation was added with signed HttpOnly session cookies and minimal identity responses.
- Previous verified checkpoint: [COMPLETED] API password-hash foundation was added with Argon2id-only PHC hash/verify helpers.

## Completed Work
- Replaced the auth login stub with API-only `POST /auth/login`, `GET /auth/me`, and `POST /auth/logout`.
- Added `AuthService` for normalized-email lookup, active-user checks, and Argon2id password verification.
- Added signed HttpOnly session cookie helpers with SameSite=Lax, production-only Secure flag, and session expiry.
- Preserved product route guards, product route behavior, web login UI, schema, migrations, refresh tokens, MFA, and audit middleware.
- Full E2E suite passed (18/18) after the login/session foundation change.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Route guards and product route protection are not implemented in this slice.
- Web login UI is not implemented in this slice.
- Dev/test user seed helper is not implemented in this slice.

## Remaining Risks
- Product routes remain public because route guards are intentionally out of scope for this slice.
- Positive login smoke was blocked because the local database had no active user with a `$argon2id$` password hash.
- Stateless signed cookie logout clears the browser cookie but does not provide server-side session revocation.
- Isolated E2E fixtures intentionally accumulate records in the dev database for now.

## Safest Next Step
- Add an approved dev/test user seed helper or seed an Argon2id user, then run positive login smoke before implementing route guards.

## Latest Verification
- `pnpm --filter api build` exited with code 0.
- `pnpm --filter web exec tsc --noEmit` exited with code 0.
- `Invoke-WebRequest -UseBasicParsing 'http://localhost:4000/health'` returned `StatusCode=200`.
- Active Argon2id user preflight returned `count=0`, so positive login smoke was blocked.
- Negative auth smoke returned `401` for unknown-user login and missing-session `/auth/me`.
- `POST /auth/logout` returned `{ "ok": true }`, and `/auth/me` after logout returned `401`.
- Public route smoke checks returned `StatusCode=200` for `/customers`, `/jobs`, `/dashboard`, and a technician jobs page.
- `pnpm --filter web test:e2e` completed with 18 passed.
- `git diff --check` exited with code 0.
