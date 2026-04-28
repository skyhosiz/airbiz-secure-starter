# Current Project Status

Updated: 2026-04-28

## Current Checkpoint
- Latest verified checkpoint: [COMPLETED] API password-hash foundation was added with Argon2id-only PHC hash/verify helpers.
- Previous verified checkpoint: [COMPLETED] E2E mutation race condition was fixed by moving affected mutation specs to isolated API-created fixtures.

## Completed Work
- Added `argon2@0.44.0` to the API package for password hashing.
- Added `apps/api/src/auth/password-hash.ts` with Argon2id-only PHC hash generation and fail-closed verification.
- Preserved login/session routes, route guards, product routes, web UI, schema, and migrations.
- Full E2E suite passed (18/18) after the password-hash helper change.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Login/session endpoints are not implemented in this slice.
- Route guards and product route protection are not implemented in this slice.
- Dev/test user seed helper is not implemented in this slice.

## Remaining Risks
- The system still has no real auth or authorization.
- `argon2` is installed, but login/session behavior still needs a separate approved slice.
- Isolated E2E fixtures intentionally accumulate records in the dev database for now.

## Safest Next Step
- Implement API login/session endpoints in the next approved narrow auth slice.

## Latest Verification
- `pnpm --filter api add argon2@0.44.0` completed after network escalation approval.
- `pnpm --filter api build` exited with code 0.
- `pnpm --filter web exec tsc --noEmit` exited with code 0.
- Manual helper check confirmed generated hash starts with `$argon2id$`, correct password verifies true, wrong password verifies false, and malformed/unsupported hashes fail closed.
- `pnpm --filter web test:e2e` completed with 18 passed.
- `git diff --check` exited with code 0.
