# Current Project Status

Updated: 2026-04-29

## Current Checkpoint
- Latest verified checkpoint: [COMPLETED] Dispatcher jobs API endpoints are guarded by NestJS session and role guards, with matching web cookie forwarding.
- Previous verified checkpoint: [COMPLETED] Customer API endpoints are guarded by NestJS session and role guards.

## Completed Work
- Added NestJS `SessionAuthGuard`, `Roles` decorator, and `RolesGuard`.
- Guarded the customer API family with `@UseGuards(SessionAuthGuard, RolesGuard)` in the required order.
- Customer API now returns `401` for unauthenticated/invalid session requests.
- Customer API allows `OWNER`, `ADMIN`, and `DISPATCHER` roles.
- Customer API returns `403` for disallowed roles such as `TECHNICIAN` and `ACCOUNTANT`.
- Web customer server fetches now forward current request cookies to the guarded customer API.
- Customer browser mutation forms now include credentials so guarded API calls receive the session cookie.
- Added customer API auth E2E coverage and updated customer E2E helpers/specs to authenticate API request contexts.
- Preserved customer response/data shape for allowed roles; no customer service contract or schema was changed.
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
- Guarded dispatcher jobs API endpoints with NestJS `SessionAuthGuard`, `RolesGuard`, and `@Roles(OWNER, ADMIN, DISPATCHER)`.
- Jobs API now returns `401` for unauthenticated/invalid session requests to dispatcher job endpoints.
- Jobs API allows `OWNER`, `ADMIN`, and `DISPATCHER` roles on dispatcher job endpoints.
- Jobs API returns `403` for disallowed roles such as `TECHNICIAN` on dispatcher job endpoints.
- Preserved technician `/jobs/technician/*` API behavior in this slice.
- Web `/jobs`, `/jobs/[id]`, and `/dashboard` server fetches now forward current request cookies to guarded jobs API reads.
- Guarded `/jobs/[id]` before fetching job detail data.
- Added server-rendered access-denied state for disallowed authenticated roles on `/jobs/[id]`.
- Jobs browser mutation calls now include credentials so guarded API calls receive the session cookie.
- Added jobs API auth E2E coverage and updated affected jobs/dashboard E2E specs to authenticate API request contexts before guarded dispatcher jobs API calls.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Technician route/API ownership auth is not implemented in this slice.
- Branch-level customer row scoping is not implemented in this slice.
- Branch-level jobs row scoping is not implemented in this slice.
- Logout UI is not implemented in this slice.
- Production user bootstrap, password reset, MFA, refresh tokens, and audit middleware are not implemented.

## Remaining Risks
- Product routes other than `/dashboard`, `/jobs`, `/jobs/[id]`, and customer UI routes remain public because broader route guards are intentionally out of scope for this slice.
- API outage or `/auth/me` failure is treated as unauthenticated for guarded web routes in these first guarded slices.
- Cross-branch customer IDOR remains possible until branch-level row scoping is designed and implemented.
- Cross-branch jobs IDOR remains possible until branch-level row scoping is designed and implemented.
- Technician `/jobs/technician/*` endpoints still use existing technician id based access checks and remain separate future auth/ownership work.
- Dev/test seed users are local/dev DB records and must not be treated as production accounts.
- Stateless signed cookie logout clears the browser cookie but does not provide server-side session revocation.
- Isolated E2E fixtures intentionally accumulate records in the dev database for now.

## Safest Next Step
- Propose the next auth slice separately, likely technician API ownership/auth or branch-level row scoping after dispatcher jobs API guard behavior is reviewed.

## Latest Verification
- `pnpm --filter api build` exited with code 0.
- `pnpm --filter web exec tsc --noEmit` exited with code 0.
- Jobs API smoke returned `401` for unauthenticated `GET /jobs`.
- Jobs API smoke returned `200` for dispatcher `GET /jobs` and returned 60 jobs.
- Jobs API smoke returned `200` for dispatcher `GET /jobs/{id}` using job `cmoj99q90000hk59gqt5lmxo7`.
- Jobs API smoke returned `403` for technician `GET /jobs`.
- Unauthenticated `/jobs` returned `307` to `/login?redirectTo=/jobs`.
- Unauthenticated `/jobs/not-a-real-job-id` returned `307` to `/login?redirectTo=/jobs/not-a-real-job-id`.
- Dispatcher `/jobs` returned `StatusCode=200`.
- Dispatcher `/jobs/{id}` returned `StatusCode=200` using job `cmoj99q90000hk59gqt5lmxo7`.
- Dispatcher `/dashboard` returned `StatusCode=200`.
- Customer API smoke returned `401` for unauthenticated `GET /customers`.
- Customer API smoke returned `401` for unauthenticated `POST /customers`.
- Customer API smoke returned `200` for dispatcher `GET /customers`.
- Customer API smoke returned `403` for technician `GET /customers`.
- Customer API smoke returned `403` for technician `POST /customers`.
- Dispatcher `/customers` returned `StatusCode=200` and rendered customer summary markup.
- Dispatcher `/customers/{id}` returned `StatusCode=200` and rendered customer detail content.
- Technician `/customers` and `/customers/{id}` returned access-denied content.
- Focused customer/API E2E completed with `13 passed`.
- `pnpm --filter web test:e2e` completed with `28 passed (7.2s)`.
- Focused jobs/dashboard E2E was attempted but blocked by sandbox `spawn EPERM`; escalation request was rejected by usage limit before Playwright results were produced.
- `git diff --check` exited with code 0.
