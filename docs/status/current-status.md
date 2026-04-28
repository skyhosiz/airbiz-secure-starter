# Current Project Status

Updated: 2026-04-28

## Current Checkpoint
- Latest verified checkpoint: [COMPLETED] Dev/test auth seed helper was added and positive login smoke passed for seeded dispatcher and technician users.
- Previous verified checkpoint: [COMPLETED] API-only login/session foundation was added with signed HttpOnly session cookies and minimal identity responses.

## Completed Work
- Added `apps/api/scripts/seed-dev-users.ts` to seed local dev/test dispatcher and technician auth users.
- Added `seed:auth-dev` API script and dev/test auth seed env placeholders.
- Seed helper refuses `NODE_ENV=production`, requires `DATABASE_URL`, requires temp passwords from env, and prints only safe identity fields.
- Positive auth smoke passed for seeded dispatcher and technician users.
- Preserved login/session implementation, route guards, product route behavior, web UI, schema, and migrations.
- Full E2E suite passed (18/18) after the seed helper change.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Route guards and product route protection are not implemented in this slice.
- Web login UI is not implemented in this slice.
- Production user bootstrap, password reset, MFA, refresh tokens, and audit middleware are not implemented.

## Remaining Risks
- Product routes remain public because route guards are intentionally out of scope for this slice.
- Dev/test seed users are local/dev DB records and must not be treated as production accounts.
- Stateless signed cookie logout clears the browser cookie but does not provide server-side session revocation.
- Isolated E2E fixtures intentionally accumulate records in the dev database for now.

## Safest Next Step
- Propose the smallest safe route-guard slice after deciding how web SSR/client requests will carry session cookies.

## Latest Verification
- `pnpm --filter api build` exited with code 0.
- `pnpm --filter web exec tsc --noEmit` exited with code 0.
- `pnpm --filter api run seed:auth-dev` created/updated dispatcher and technician dev/test users and printed only safe identity fields.
- Dispatcher auth smoke confirmed login role/email, no `passwordHash`, `/auth/me` same id, logout ok, and `/auth/me` after logout returned `401`.
- Technician auth smoke confirmed role/email and no `passwordHash`.
- Public route smoke checks returned `StatusCode=200` for `/customers`, `/jobs`, `/dashboard`, and `/jobs`.
- `pnpm --filter web test:e2e` completed with 18 passed.
- `git diff --check` exited with code 0.
