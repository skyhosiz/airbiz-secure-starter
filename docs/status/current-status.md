# Current Project Status

Updated: 2026-04-29

## Current Checkpoint
- Latest verified checkpoint: [COMPLETED] Web `/login` page is connected to the existing API auth endpoints.
- Previous verified checkpoint: [COMPLETED] Dev/test auth seed helper was added and positive login smoke passed for seeded dispatcher and technician users.

## Completed Work
- Added browser login form handling for `POST /auth/login` with `credentials: 'include'`.
- Added post-login `GET /auth/me` confirmation before treating login as successful.
- Added login loading/error state handling and safe relative redirect fallback to `/dashboard`.
- Preserved public access for `/dashboard`, `/jobs`, `/customers`, and technician routes.
- Preserved API auth endpoints, backend auth contracts, schema, middleware, route guards, and global auth state.
- Added `apps/api/scripts/seed-dev-users.ts` to seed local dev/test dispatcher and technician auth users.
- Added `seed:auth-dev` API script and dev/test auth seed env placeholders.
- Seed helper refuses `NODE_ENV=production`, requires `DATABASE_URL`, requires temp passwords from env, and prints only safe identity fields.
- Positive auth smoke passed for seeded dispatcher and technician users.
- Full E2E suite passed (18/18) after the web login change.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Route guards and product route protection are not implemented in this slice.
- Logout UI is not implemented in this slice.
- Production user bootstrap, password reset, MFA, refresh tokens, and audit middleware are not implemented.

## Remaining Risks
- Product routes remain public because route guards are intentionally out of scope for this slice.
- Dev/test seed users are local/dev DB records and must not be treated as production accounts.
- Stateless signed cookie logout clears the browser cookie but does not provide server-side session revocation.
- Isolated E2E fixtures intentionally accumulate records in the dev database for now.

## Safest Next Step
- Propose the next auth slice separately, likely route-guard design after SSR/client session behavior is agreed.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit` exited with code 0.
- `/login` returned `StatusCode=200` and contained `login`.
- Public route smoke checks returned `StatusCode=200` for `/dashboard`, `/jobs`, and `/customers`.
- Browser smoke confirmed wrong password stayed on `/login` with `invalid credentials`.
- Browser smoke confirmed successful login redirected to `/dashboard` after `POST /auth/login` and `GET /auth/me`.
- Focused technician jobs summary spec completed with `1 passed`.
- User-reported `pnpm --filter web test:e2e` completed with `18 passed (5.6s)`.
- `git diff --check` exited with code 0.
