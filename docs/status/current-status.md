# Current Project Status

Updated: 2026-04-29

## Current Checkpoint
- Latest verified checkpoint: [COMPLETED] Customer UI routes are guarded by server-side auth session and role verification.
- Previous verified checkpoint: [COMPLETED] `/jobs` index is guarded by server-side auth session and role verification.

## Completed Work
- Guarded `/customers` and `/customers/[id]` before fetching customer data.
- Allowed customer UI access for `OWNER`, `ADMIN`, and `DISPATCHER` roles.
- Added server-rendered access-denied state for disallowed authenticated roles such as `TECHNICIAN` and `ACCOUNTANT`.
- Updated customer E2E specs to authenticate authorized browser contexts through the real API login endpoint.
- Added customer auth E2E coverage for unauthenticated redirect and technician access-denied behavior.
- Preserved customer API endpoints, forms, submit behavior, data shape, links, and masked phone output.
- Preserved `/jobs/[id]`, `/jobs`, dashboard, and technician route behavior in this slice.
- Guarded `/jobs` index only; unauthenticated requests redirect to `/login?redirectTo=/jobs`.
- Allowed `/jobs` access for `OWNER`, `ADMIN`, and `DISPATCHER` roles.
- Added server-rendered access-denied state for disallowed authenticated roles such as `TECHNICIAN`.
- Updated jobs E2E specs to authenticate authorized browser contexts through the real API login endpoint.
- Added jobs auth E2E coverage for unauthenticated redirect and technician access-denied behavior.
- Preserved `/jobs/[id]`, `/customers`, and technician routes as public in this slice.
- Added server-only web auth session helper that forwards current request cookies to API `GET /auth/me`.
- Guarded `/dashboard` only; unauthenticated requests redirect to `/login?redirectTo=/dashboard`.
- Updated dashboard E2E specs to authenticate browser contexts through the real API login endpoint.
- Added dashboard auth E2E coverage for unauthenticated redirect behavior.
- Preserved public access for `/jobs`, `/customers`, and technician routes.
- Preserved API auth endpoints, backend auth contracts, schema, middleware, and global auth state.
- Added browser login form handling for `POST /auth/login` with `credentials: 'include'`.
- Added post-login `GET /auth/me` confirmation before treating login as successful.
- Added login loading/error state handling and safe relative redirect fallback to `/dashboard`.
- Added `apps/api/scripts/seed-dev-users.ts` to seed local dev/test dispatcher and technician auth users.
- Added `seed:auth-dev` API script and dev/test auth seed env placeholders.
- Seed helper refuses `NODE_ENV=production`, requires `DATABASE_URL`, requires temp passwords from env, and prints only safe identity fields.
- Positive auth smoke passed for seeded dispatcher and technician users.
- Full E2E suite passed (18/18) after the web login change.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Route guards for `/jobs/[id]`, technician routes, and other product routes are not implemented in this slice.
- Customer API endpoints remain public and still need a separate backend/API authorization slice.
- Logout UI is not implemented in this slice.
- Production user bootstrap, password reset, MFA, refresh tokens, and audit middleware are not implemented.

## Remaining Risks
- Product routes other than `/dashboard`, `/jobs` index, and customer UI routes remain public because broader route guards are intentionally out of scope for this slice.
- API outage or `/auth/me` failure is treated as unauthenticated for guarded web routes in these first guarded slices.
- `/jobs/[id]` remains intentionally public until a separate approved slice guards job detail routes.
- Direct customer API access remains an IDOR/data leak risk until backend/API auth is added.
- Dev/test seed users are local/dev DB records and must not be treated as production accounts.
- Stateless signed cookie logout clears the browser cookie but does not provide server-side session revocation.
- Isolated E2E fixtures intentionally accumulate records in the dev database for now.

## Safest Next Step
- Propose the next auth slice separately, likely backend/API authorization for customer or job detail data after UI guard behavior is reviewed.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit` exited with code 0.
- Auth preflight login/me returned dispatcher identity and confirmed `/auth/me` same id.
- Unauthenticated `/customers` returned `307` with `Location=/login?redirectTo=/customers`.
- Unauthenticated `/customers/customer-auth-check` returned `307` with `Location=/login?redirectTo=%2Fcustomers%2Fcustomer-auth-check`.
- Dispatcher `/customers` returned `StatusCode=200` and rendered customer summary markup.
- Dispatcher `/customers/{id}` returned `StatusCode=200` and rendered customer detail content.
- Technician `/customers` and `/customers/{id}` returned access-denied content.
- Public route smoke checks returned `StatusCode=200` for `/jobs/[id]` and a technician jobs route.
- Focused customer E2E completed with `9 passed`.
- `pnpm --filter web test:e2e` completed with `25 passed (6.8s)`.
- `git diff --check` exited with code 0.
