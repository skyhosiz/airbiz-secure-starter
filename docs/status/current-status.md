# Current Project Status

Updated: 2026-04-30

## Current Checkpoint
- Latest verified checkpoint: [COMPLETED] Dispatcher jobs API records are scoped to the authenticated session branch with runtime cross-branch smoke PASS.
- Previous verified checkpoint: [COMPLETED] Customer API records are scoped to the authenticated session branch for reads and customer-owned mutations.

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
- Guarded `/jobs/technician/*` API routes with focused session-based technician workflow access guards.
- Technician workflow API read routes allow `OWNER`, `ADMIN`, and `DISPATCHER`, and allow `TECHNICIAN` only when `request.user.id === :technicianId`.
- Technician workflow API mutation routes allow only `TECHNICIAN` when `request.user.id === :technicianId`.
- Technician wrong-`technicianId` requests return `403`; existing job-not-assigned checks remain in the technician services and keep `404` behavior.
- Web `/technician/jobs/[technicianId]` and `/technician/jobs/[technicianId]/[jobId]` now require session access before fetching technician data.
- Web technician SSR fetches forward current request cookies to guarded technician API reads.
- Technician detail mutation forms render only for the authenticated technician who owns the route.
- Technician browser notes/status/photo mutations now include credentials so guarded API calls receive the session cookie.
- Technician E2E fixtures now assign mutation test jobs to the logged-in technician id returned by `/auth/me`, not a hardcoded technician id.
- Added technician API ownership E2E coverage and technician route auth E2E coverage.
- API rate limiting now keeps the default `300` requests per `15` minutes but allows local/E2E override through `API_RATE_LIMIT_MAX` and `API_RATE_LIMIT_WINDOW_MS`.
- E2E auth helper failures now include the login response status and body so `401` and `429` failures are distinguishable.
- Customer API list/detail reads now filter by the authenticated user's `branchId`.
- Customer create now uses the authenticated session branch instead of trusting a client-supplied `branchId`.
- Customer service-location and aircon-unit mutations now verify the customer belongs to the authenticated session branch.
- Customer branch-scoping E2E coverage verifies same-branch list/detail behavior and session-branch customer creation.
- Dispatcher jobs list/detail reads now filter by the authenticated session `branchId`.
- Dispatcher jobs form options now return only same-branch customers, service locations, aircon units, and active technicians.
- Dispatcher job creation now uses the authenticated session branch instead of trusting a client-supplied `branchId`.
- Dispatcher job creation validates customer, service location, aircon unit, and technician branch ownership before creating a job.
- Dispatcher job status updates now require the job to belong to the authenticated session branch and return not found for out-of-scope IDs.
- Existing web create-job payload compatibility is preserved by keeping `branchId` as an optional legacy/ignored DTO field.
- Added focused jobs API E2E coverage for session-branch list assertions, branch-scoped form options, session-branch create behavior, and branch-scoped status updates.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Automated Playwright/E2E coverage for the real Branch B fixture IDs is not implemented yet.
- Logout UI is not implemented in this slice.
- Production user bootstrap, password reset, MFA, refresh tokens, and audit middleware are not implemented.

## Remaining Risks
- Product routes outside `/dashboard`, `/jobs`, `/jobs/[id]`, customer UI routes, and technician workflow routes may still be public because broader route guards are intentionally out of scope for this slice.
- API outage or `/auth/me` failure is treated as unauthenticated for guarded web routes in these first guarded slices.
- Dispatcher jobs branch scoping passed runtime smoke with real local Branch A and Branch B fixture IDs, but the focused E2E spec does not yet automate that exact Branch B regression.
- Dev/test seed users are local/dev DB records and must not be treated as production accounts.
- Branch B smoke fixture data remains local DB state only.
- Stateless signed cookie logout clears the browser cookie but does not provide server-side session revocation.
- Isolated E2E fixtures intentionally accumulate records in the dev database for now.
- Local full-suite E2E depends on using a high enough local rate-limit override or a fresh API runtime.

## Safest Next Step
- Add focused automated regression coverage for real two-branch jobs scoping without relying on ad hoc local DB fixture state.

## Latest Verification
- `pnpm --filter api build` exited with code 0.
- `pnpm --filter web exec tsc --noEmit` exited with code 0.
- Runtime preflight verified the authenticated technician user id `cmoj6o3940001k5kopm9lmx4x` is usable as a technician route id: `GET /jobs/technician/cmoj6o3940001k5kopm9lmx4x` returned `200`.
- Runtime preflight also verified the previous IDOR exposure: unauthenticated `GET /jobs/technician/tech-test-001` returned `200`, and authenticated technician access to `tech-test-001` returned `200` before this guard slice.
- Focused technician/API E2E completed with `14 passed (12.2s)`.
- Focused E2E covered unauthenticated technician API reads, dispatcher read-only technician access, dispatcher technician mutation rejection, technician-own read/mutation, technician wrong-technician rejection, dispatcher `/jobs -> /technician/jobs/:technicianId` navigation, read-only dispatcher technician detail UI, technician-own mutation form visibility, notes/status/photo mutations, and protected photo rendering.
- A full E2E run was attempted with `40 tests using 1 worker`; it completed `25 passed` before failures cascaded after API runtime rate limiting.
- During the full E2E attempt, unauthenticated technician API read returned `429` instead of the expected `401`, and subsequent auth logins failed after the API entered rate limiting.
- After the full E2E attempt, `GET /health` returned `429` on repeated checks, so full E2E was not verified as passing in this slice.
- `git diff --check --cached` exited with code 0.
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
- `pnpm --filter api build` exited with code 0 after the rate-limit configurability change.
- `pnpm --filter web exec tsc --noEmit` exited with code 0 after the E2E auth diagnostic change.
- `git diff --check` exited with code 0 after the rate-limit/E2E diagnostic change.
- Dispatcher auth smoke returned `200` with `role=DISPATCHER` and `branchId=dev-test-branch`.
- Full E2E completed with `41 passed (16.4s)`.
- `pnpm --filter api build` exited with code 0 after the customer branch-scoping change.
- `pnpm --filter web exec tsc --noEmit` exited with code 0 after the customer branch-scoping E2E updates.
- `git diff --check` exited with code 0 after the customer branch-scoping change.
- Full E2E completed with `41 passed (16.4s)` after customer branch-scoping and rate-limit changes.
- `pnpm --filter api build` exited with code 0 after the dispatcher jobs branch-scoping change.
- `pnpm --filter web exec tsc --noEmit` exited with code 0 after the dispatcher jobs branch-scoping E2E updates.
- `git diff --check` exited with code 0 after the dispatcher jobs branch-scoping change.
- `git status --short` after implementation showed modified dispatcher jobs API files, the focused jobs API E2E spec, and no `test-results/` file.
- Runtime branch-scope smoke for commit `e3d324c Guard dispatcher jobs by branch scope` passed using real local Branch A and Branch B fixture IDs.
- Smoke verified dispatcher login after temporary local password reset, `GET /auth/me` returned `branchId=dev-test-branch` and allowed role, and the original password hash was restored after smoke.
- Smoke verified `GET /jobs` excluded `smoke-job-b`.
- Smoke verified `GET /jobs/smoke-job-b` returned `404`.
- Smoke verified `PATCH /jobs/smoke-job-b/status` returned `404`.
- Smoke verified `GET /jobs/form-options` excluded Branch B customer, service location, aircon unit, and technician records.
- Smoke verified `POST /jobs` with legacy `branchId=smoke-branch-b` and valid Branch A relations created a Branch A job.
- Smoke verified `POST /jobs` with Branch B relations was rejected with `400`.
- `pnpm --filter api build` exited with code 0 after the runtime smoke.
- `pnpm --filter web exec tsc --noEmit` exited with code 0 after the runtime smoke.
- `git diff --check` exited with code 0 after the runtime smoke.
- `git diff --cached --check` exited with code 0 after the runtime smoke.
- Final `git status --short` after runtime smoke and generated-file cleanup had no output.
