# Current Project Status

Updated: 2026-05-08

## Current Checkpoint
- Workflow automation slice adds safe local PowerShell helpers for generated-artifact cleanup, worktree safety checks, validation, PR summary scaffolding, and a branch-only local commit gate.
- `.gitignore` now covers generated `*.tsbuildinfo` files and `apps/web/test-results/`; no tracked files were untracked.
- No application source behavior, API/frontend behavior, DB behavior, migration, `.env`, auto-push, or auto-merge behavior changed.
- Auto-commit helper behavior is local-only, forbidden on `main`, validation-gated, and allow-list staged only.
- Workflow automation verification in this process:
  - `powershell -ExecutionPolicy Bypass -File scripts/clean-generated.ps1` passed.
  - `powershell -ExecutionPolicy Bypass -File scripts/verify-worktree-safe.ps1` passed.
  - `powershell -ExecutionPolicy Bypass -File scripts/run-validation.ps1` passed with Playwright not attempted.
  - `powershell -ExecutionPolicy Bypass -File scripts/run-workflow-gate.ps1 -Mode Validate` passed with Playwright not attempted.
  - `git diff --check` passed.
- Reporting drilldown slice implements a read-only Service Jobs Drilldown Table with `GET /reports/service-jobs-summary/jobs`.
- Drilldown rows are branch-scoped from the session only and reuse the same date/status filters as the Service Jobs Summary Report.
- No export/PDF/chart/revenue reporting or branch selector was added.
- Drilldown verification in this process:
  - focused E2E reported `6 passed, 0 failed, 0 skipped`.
  - `pnpm.cmd --filter api build` passed.
  - `pnpm.cmd --filter web exec tsc --noEmit` passed.
  - `git diff --check` passed.
- Agent workflow guardrails branch `chore/codex-senior-workflow-guardrails` adds senior Codex operating rules to existing guidance files only.
- This guardrail docs/process slice changes no application source behavior, no DB/migration behavior, no `.env` values, and creates no new folders.
- Verification for this docs/process slice: `git diff --check` passed.
- Reporting slice on 2026-05-07 implements a read-only Service Jobs Summary Report with `GET /reports/service-jobs-summary` and frontend route `/reports/service-jobs-summary`.
- Reporting RBAC is OWNER/ADMIN/DISPATCHER only; TECHNICIAN is denied, unauthenticated requests are rejected, and report branch scope comes only from the session identity (`request.user.branchId`) with no `branchId` query accepted.
- Reporting verification in this process:
  - `pnpm.cmd --filter web exec playwright test e2e/reports-service-jobs-summary.spec.ts --workers=1 --reporter=list` ran against local runtime and reported `6 passed, 0 failed, 0 skipped`.
  - `pnpm.cmd --filter api build` passed.
  - `pnpm.cmd --filter web exec tsc --noEmit` passed.
  - `git diff --check` passed.
  - No PDF/export, charts, invoice/revenue reporting, branch selector, GitHub, push, remote action, or secret/env value output was added.
- Latest user-side full E2E checkpoint on 2026-05-07: `pnpm.cmd --filter web exec playwright test --workers=1 --reporter=list` was reported as 66/66 passed with 0 failures after the E2E fixture pipeline was moved away from rate-limited API mutation setup.
- The final E2E stability patch keeps backend rate limiting unchanged and creates customer, service location, aircon unit, and technician job fixture rows through safety-gated Prisma setup inside `apps/web/e2e/helpers/test-fixtures.ts`.
- E2E auth setup now supports reusing an authenticated session/cookie for browser context setup to reduce duplicate seed-user login calls during the full suite.
- Existing dirty-tree safety gates were updated only for the currently changed E2E helper/spec files; generated Playwright artifacts and TypeScript build info remain excluded from commits.
- Commit 6/7 local follow-up source patch on 2026-05-07 adds a same-branch secondary technician E2E fixture so the cross-technician ownership/route tests no longer need to skip when seed data has only one technician.
- The secondary technician fixture is E2E-only, uses the same branchId as the primary technician fixture, creates no jobs, and cleanup targets only related AuditLog rows and the secondary User row.
- Verification in this process after the secondary fixture patch:
  - `pnpm.cmd --filter api build` passed.
  - `pnpm.cmd --filter web exec tsc --noEmit` passed.
  - `git diff --check` passed.
  - `git diff --cached --check` passed with no staged diff.
  - Full Playwright was attempted but is not runtime proof in this process: the first run was blocked by sandbox `spawn EPERM`; the escalated run failed because this process had no E2E auth env and API/Web runtime was unreachable (`ECONNREFUSED`), and dirty-tree safety gates skipped some specs.
- No `66 passed, 0 skipped, 0 failed` proof is recorded for the secondary fixture patch yet, and no amend should be made from this patch until user-side/runtime E2E confirms it.
- Follow-up patch allows the secondary fixture dirty paths in the existing safety-gated specs and relaxes the technician photo view image assertion to match the protected file path regardless of `localhost` versus `127.0.0.1` host rendering.
- User-side E2E before this follow-up showed the secondary technician tests passing, but still had `27 skipped` from safety-gate dirty paths and `1 failed` from strict image host matching; a fresh `66 passed, 0 skipped, 0 failed` run is still required.
- Commit 6 final amend checkpoint on 2026-05-07: full web Playwright reporter evidence is `64 passed, 2 skipped, 0 failed`; no failed browser UI test remains in the latest recorded run.
- The two skipped tests were:
  - `e2e\technician-api-auth.spec.ts:52:5 › technician receives 403 for another technician workflow` skipped with reason `Requires at least two technicians for cross-technician ownership coverage`.
  - `e2e\technician-route-auth.spec.ts:11:5 › technician cannot open another technician workload route` skipped with reason `Requires at least two technicians for cross-technician route coverage`.
- Commit 6 final amend fixes include removing the browser hydration visual lock from login/MFA setup controls, moving hydration protection into submit/click handlers, fixing browser API URL fallback to use the current loopback host, adding `allowedDevOrigins: ['127.0.0.1']`, and updating customer/technician mutation forms to use the same browser-aware API URL resolution.
- Commit 6 deferred items remain QR rendering, recovery codes, MFA disable flow, and MFA audit logging; skipped tests are not recorded as passed.
- Latest verified checkpoint: [SOURCE VERIFIED LOCAL / RUNTIME BLOCKED] Commit 7 MFA recovery codes source is implemented locally, but focused/runtime E2E proof is not recorded in this process because required runtime env values were not visible to the Playwright process.
- Commit 7 source adds separate `MfaRecoveryCode` schema/model and migration `prisma/migrations/20260507093000_add_mfa_recovery_codes/migration.sql`.
- Commit 7 source stores recovery codes as Argon2id PHC hashes only, generates 10 crypto-random grouped recovery codes, displays plaintext codes once from API/UI state, and uses bounded hash concurrency to avoid hashing all 10 codes in parallel.
- Commit 7 source adds authenticated OWNER/ADMIN `POST /auth/mfa/recovery-codes/generate` and `GET /auth/mfa/recovery-codes/status`; status returns only `unusedCount`.
- Commit 7 source extends `/auth/login` with optional `recoveryCode` fallback for MFA-enabled OWNER/ADMIN users while preserving password-first validation, reset-required priority, no session before second factor, generic failure for invalid/used recovery codes, and unchanged DISPATCHER/TECHNICIAN password-only login.
- Commit 7 source adds a separate in-memory recovery-code limiter key space `mfa-recovery-login:<userId>`; existing in-memory multi-instance limiter risk remains.
- Commit 7 source adds minimal `/settings/security` recovery code UI and login MFA challenge recovery-code input; recovery codes live only in React state and no localStorage/sessionStorage/query-string persistence was added.
- Commit 7 source adds focused `apps/web/e2e/mfa-recovery-codes.spec.ts` coverage for generation, one-time display, hashed DB storage, status endpoint, regenerate invalidation, recovery login, reuse failure, invalid failure, reset-required priority, and DISPATCHER/TECHNICIAN unchanged behavior.
- Verification in this process:
  - Initial `pnpm.cmd run db:generate` attempts failed with Windows `EPERM` while renaming a Prisma query engine DLL.
  - `netstat -ano` identified local listeners on ports `3000` and `4000`; those two local runtime processes were stopped, then `pnpm.cmd run db:generate` passed.
  - `pnpm.cmd --filter api build` passed.
  - `pnpm.cmd --filter web exec tsc --noEmit` passed.
  - `git diff --check` passed.
  - `git diff --cached --check` passed.
  - Runtime env visibility check before stopping local runtime reported `NODE_ENV Present=False`, `DATABASE_URL Present=False`, `MFA_TOTP_ENCRYPTION_KEY Present=False`, `PLAYWRIGHT_API_URL Present=False`, and `PLAYWRIGHT_BASE_URL Present=False`; no env values were printed.
  - Focused recovery-code E2E and the four regression specs have not passed yet after Commit 7 source in this process.
- Commit 7 runtime proof still requires migration applied to the local/dev/test DB, API/Web running with the new source, and exact Playwright reporter output for recovery plus the four regression specs.
- [Previous runtime verified checkpoint] Commit 6 adds MFA setup UI and passed all required focused E2E gates with `0 failed` and `0 skipped`.
- Commit 6 source includes safe `mfaEnabled: boolean` in authenticated identity responses, protected `/settings/security`, client `MfaSetupCard`, frontend browser API host fallback for local loopback, API CORS support for `127.0.0.1:3000`, and CSP `connect-src` support for `http://127.0.0.1:4000`.
- Commit 6 source also includes hydration gates for browser login and MFA setup controls so Playwright/user clicks do not land on static pre-hydration HTML.
- Commit 6 focused setup UI proof verified `/settings/security`, OWNER setup UI, ADMIN setup page access, DISPATCHER/TECHNICIAN access denied, manual setup UX, valid TOTP enable, same-session `/auth/me` after enable, `mfaEnabled` safe identity response, browser storage safety, frontend browser API host fallback, and post-setup password-only login requiring MFA.
- Commit 6 source verification in this process passed: `pnpm.cmd --filter api build`, `pnpm.cmd --filter web exec tsc --noEmit`, `git diff --check`, and `git diff --cached --check`.
- Commit 6 E2E command/result:
```text
pnpm.cmd --filter web exec playwright test e2e/mfa-setup-ui.spec.ts --workers=1 --reporter=list

Running 4 tests using 1 worker

  ok 1 [chromium] › e2e\mfa-setup-ui.spec.ts:447:5 › OWNER can complete MFA setup UI and future logins require TOTP (817ms)
  ok 2 [chromium] › e2e\mfa-setup-ui.spec.ts:559:5 › ADMIN can access the MFA setup page (384ms)
  ok 3 [chromium] › e2e\mfa-setup-ui.spec.ts:570:5 › DISPATCHER access is denied on the MFA setup page (314ms)
  ok 4 [chromium] › e2e\mfa-setup-ui.spec.ts:580:5 › TECHNICIAN access is denied on the MFA setup page (353ms)

  4 passed (3.0s)
```
- Commit 5 MFA regression command/result:
```text
pnpm.cmd --filter web exec playwright test e2e/mfa-totp-auth.spec.ts --workers=1 --reporter=list

Running 7 tests using 1 worker

  ok 1 [chromium] › e2e\mfa-totp-auth.spec.ts:591:5 › OWNER MFA setup returns otpauth URL and valid TOTP enables MFA with encrypted storage (87ms)
  ok 2 [chromium] › e2e\mfa-totp-auth.spec.ts:640:5 › OWNER MFA password-only login returns mfaRequired and no normal cookie (32ms)
  ok 3 [chromium] › e2e\mfa-totp-auth.spec.ts:659:5 › OWNER MFA invalid TOTP fails and does not issue a normal cookie (33ms)
  ok 4 [chromium] › e2e\mfa-totp-auth.spec.ts:677:5 › OWNER MFA valid TOTP issues a normal session (37ms)
  ok 5 [chromium] › e2e\mfa-totp-auth.spec.ts:702:5 › browser MFA login keeps password and TOTP code out of browser storage (633ms)
  ok 6 [chromium] › e2e\mfa-totp-auth.spec.ts:736:5 › DISPATCHER and TECHNICIAN login remains unchanged (85ms)
  ok 7 [chromium] › e2e\mfa-totp-auth.spec.ts:745:5 › reset-required OWNER with MFA enabled returns resetRequired before mfaRequired (56ms)

  7 passed (2.0s)
```
- Reset-required regression command/result:
```text
pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list

Running 5 tests using 1 worker

  ok 1 [chromium] › e2e\reset-required-auth.spec.ts:883:5 › reset-required login challenge does not issue a normal session cookie (44ms)
  ok 2 [chromium] › e2e\reset-required-auth.spec.ts:920:5 › reset-required browser login clears a stale normal cookie and shows reset form (472ms)
  ok 3 [chromium] › e2e\reset-required-auth.spec.ts:968:5 › reset-required stale session is rejected by auth/me and jobs access (355ms)
  ok 4 [chromium] › e2e\reset-required-auth.spec.ts:1011:5 › normal dispatcher and technician login flows still authenticate (75ms)
  ok 5 [chromium] › e2e\reset-required-auth.spec.ts:1019:5 › reset completion invalidates the temp password and allows the new password after re-login (211ms)

  5 passed (2.4s)
```
- Jobs auth regression command/result:
```text
pnpm.cmd --filter web exec playwright test e2e/jobs-api-auth.spec.ts --workers=1 --reporter=list

Running 7 tests using 1 worker

  ok 1 [chromium] › e2e\jobs-api-auth.spec.ts:701:5 › jobs API rejects unauthenticated dispatcher reads (21ms)
  ok 2 [chromium] › e2e\jobs-api-auth.spec.ts:712:5 › jobs API rejects technician dispatcher reads (43ms)
  ok 3 [chromium] › e2e\jobs-api-auth.spec.ts:721:5 › jobs API allows dispatcher list and detail reads (59ms)
  ok 4 [chromium] › e2e\jobs-api-auth.spec.ts:738:5 › jobs form options are scoped to the dispatcher session branch (57ms)
  ok 5 [chromium] › e2e\jobs-api-auth.spec.ts:764:5 › jobs API creates jobs under the dispatcher session branch (69ms)
  ok 6 [chromium] › e2e\jobs-api-auth.spec.ts:789:5 › jobs API status updates are scoped to dispatcher branch jobs (65ms)
  ok 7 [chromium] › e2e\jobs-api-auth.spec.ts:821:5 › jobs API enforces Branch A dispatcher scope against explicit Branch B fixture records (96ms)

  7 passed (1.5s)
```
- QR rendering, MFA disable flow, MFA audit logging, and rollout/enforcement policy remain deferred.
- In-memory limiter multi-instance risk remains.
- Commit 5 runtime preconditions verified user-side: `NODE_ENV=test`, `DATABASE_URL` present for local/dev/test postgres without recording or printing the value, `MFA_TOTP_ENCRYPTION_KEY` present with length `44` and value not printed, API `/health` returned HTTP 200, and Web `/login` returned HTTP 200.
- Commit 5 focused MFA proof command `pnpm.cmd --filter web exec playwright test e2e/mfa-totp-auth.spec.ts --workers=1 --reporter=list` passed with exact result `7 passed (2.7s), 0 skipped, 0 failed`.
- Commit 5 reset-required regression command `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list` passed with exact result `5 passed (2.4s), 0 skipped, 0 failed`.
- Commit 5 jobs auth regression command `pnpm.cmd --filter web exec playwright test e2e/jobs-api-auth.spec.ts --workers=1 --reporter=list` passed with exact result `7 passed (1.3s), 0 skipped, 0 failed`.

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
- Seed helper now supports optional env-driven owner/admin seed users without hardcoded passwords.
- Seed helper now fails closed when owner/admin email and temp password env pairs are incomplete.
- E2E auth helpers now require explicit `PLAYWRIGHT_*` or `AUTH_SEED_*` credentials and no longer use hardcoded fallback passwords.
- `.env.example` auth secrets and temp passwords now use obvious placeholder values instead of real-looking passwords.
- Dev/test seed password env vars now reject empty values and obvious placeholders such as `<...>`, `replace-with`, `placeholder`, `changeme`, `change-me`, and `example`.
- `.env.example` now states that seed password placeholders are intentionally rejected and must be replaced with local-only secrets before seeding.
- API `ConfigModule` now validates runtime-read `SESSION_SECRET` and `LINE_CHANNEL_SECRET` at boot.
- Runtime secret validation rejects missing, empty, obvious placeholder, and too-short values without printing secret values.
- `.env.example` now separates active boot-validated runtime secrets from active non-boot-validated runtime config and reserved/future placeholders.
- Reserved/future `JWT_*`, S3, and LINE outbound placeholders remain documented but explicitly not read or boot-validated today.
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
- Added focused jobs API E2E regression coverage for explicit Branch B fixture IDs supplied through non-secret Playwright env vars.
- Branch B regression coverage asserts list exclusion, detail `404`, status-update `404`, form-options exclusion, legacy client `branchId` ignore behavior, and Branch B relation rejection.
- Full `jobs-api-auth.spec.ts` passed with 7 tests after runtime secret validation and E2E auth fallback hardening.
- Added schema-only user password lifecycle fields: `passwordResetRequired`, `passwordChangedAt`, and `passwordResetRequiredAt`.
- Created migration `20260501093000_add_user_password_lifecycle` but did not apply it to any database.
- Preserved `/auth/login`, frontend login, E2E auth helpers, API controllers/services, production bootstrap, reset endpoints, reset UI, and MFA behavior in this slice.
- Added `apps/api/scripts/bootstrap-owner.ts` as an operator-run owner bootstrap/reset script.
- Added `pnpm --filter api bootstrap:owner` package script.
- Bootstrap owner script requires `BOOTSTRAP_OWNER_BRANCH_ID`, verifies the Branch exists, and does not create, auto-pick, or find Branch by name.
- Bootstrap owner script requires explicit confirmation env vars, rejects obvious placeholder temp passwords, checks lifecycle columns before writing, and prints only safe owner fields on success.
- Preserved `/auth/login`, frontend login, E2E auth helpers, migrations, reset endpoints, reset UI, and MFA behavior in the bootstrap-owner slice.
- Focused reset-required E2E ran successfully with exact command: pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list
- Exact result: 5 passed (2.9s), 0 skipped, 0 failed
- Cases covered: no normal cookie on resetRequired, stale cookie cleared by browser reset-required login, /auth/me rejects stale reset-required owner session, GET /jobs rejects stale reset-required owner session, reset completion no cookie/no auto-login, old temp password fails, new password login succeeds after re-login, dispatcher login unchanged, technician login unchanged, passwords not stored in browser storage
- Fixture setup: spec-created unique OWNER/DISPATCHER/TECHNICIAN, branchId dev-test-branch, stale cookie source spec-created, cleanup result from source/test evidence if available
- Commit 2 left reset audit logging deferred; Commit 3 now implements and user-side verifies reset-required AuditLog writes.
- Commit 3 focused reset-required E2E verified `PASSWORD_RESET_REQUIRED_LOGIN_CHALLENGE`, `PASSWORD_RESET_COMPLETED`, and `PASSWORD_RESET_FAILED` for an identifiable invalid-current-password failure path.
- Commit 3 focused reset-required E2E verified whitelist-only AuditLog metadata, no full email/currentPassword/newPassword/password/passwordHash/session/cookie/token/header/request body in metadata, and `resetExpired` as boolean-only metadata.
- Commit 4 jobs API auth E2E source now creates unique local/dev/test Branch A and Branch B fixtures, dispatcher/technician users, customers, service locations, aircon units, and future-scheduled jobs inside `jobs-api-auth.spec.ts`.
- Commit 4 jobs API auth E2E source now uses spec-created explicit credentials and no longer requires `PLAYWRIGHT_AUTH_*`, `AUTH_SEED_*`, or `PLAYWRIGHT_BRANCH_B_*` env fixtures.
- Commit 4 jobs API auth E2E source keeps the safety gate local-only: `DATABASE_URL` must be present in the Playwright process, `NODE_ENV` must not be production, DB confidence must be local/dev/test, and API/Web runtime must be reachable before fixture mutation.
- Commit 4 jobs API auth E2E source teardown deletes only spec-created AuditLog, JobPhoto, Invoice/Payment, Job, AirconUnit, ServiceLocation, Customer, User, and Branch rows; teardown warnings are safe high-level messages only.
- Commit 4 user-side runtime proof verified the self-contained Branch A/B fixture path with no seed auth env required and no `PLAYWRIGHT_BRANCH_B_*` required.
- Commit 4 user-side runtime proof verified per-run Branch A/B dispatcher, technician, customer, location, unit, and job fixtures.
- Commit 4 user-side runtime proof verified jobs branch scope/RBAC assertions: unauthenticated reads `401`, technician dispatcher access `403`, dispatcher list/detail `200`, form options scoped to the session branch, create ignores client `branchId` and uses the session branch, status update is scoped to the session branch, and Branch B is hidden/denied.
- Commit 4 user-side runtime proof completed teardown for spec-created rows only.
- Commit 5 source adds `MFA_TOTP_ENCRYPTION_KEY` validation as a base64-encoded 32-byte key and uses AES-256-GCM for TOTP secret encryption.
- Commit 5 source adds `mfaTotpSecretEncrypted` and `mfaTotpVerifiedAt` fields while reusing existing `User.mfaEnabled` as the active TOTP enabled flag.
- Commit 5 source adds OWNER/ADMIN-only `POST /auth/mfa/totp/setup` and `POST /auth/mfa/totp/enable`; setup returns `secret` and `otpauthUrl` once and stores no pending secret.
- Commit 5 source updates `/auth/login` to accept optional `totpCode`; reset-required OWNER/ADMIN remains higher priority than MFA and no normal session cookie is issued before valid TOTP.
- Commit 5 source keeps DISPATCHER and TECHNICIAN login unchanged and does not force MFA for them.
- Commit 5 source adds a separate in-memory MFA attempt limiter using `mfa-login:` and `mfa-enable:` key spaces, separate from reset-completion limiting.
- Commit 5 source adds a minimal LoginForm TOTP step and clears password/TOTP state after success or return-to-login.
- Commit 5 source adds focused self-contained `mfa-totp-auth.spec.ts` coverage for setup, enable, password-only MFA challenge, invalid/valid TOTP login, reset-required priority, dispatcher/technician unchanged login, browser storage privacy, and encrypted DB storage checks.
- Commit 6 source adds safe `mfaEnabled: boolean` to the authenticated identity shape returned by successful `/auth/login` sessions and `/auth/me`.
- Commit 6 source adds protected SSR route `/settings/security`; unauthenticated requests redirect to `/login?redirectTo=/settings/security`, OWNER/ADMIN can access MFA setup, and DISPATCHER/TECHNICIAN receive an access-denied page state.
- Commit 6 source adds client `MfaSetupCard` for stateless MFA setup UI: start setup, show one-time setup key plus `otpauthUrl`, manual setup instructions, 6-digit enable flow, cancel flow, and enabled state.
- Commit 6 source keeps the setup secret, `otpauthUrl`, and TOTP code in React state only; no localStorage, sessionStorage, query-string, or cookie persistence was added for setup data.
- Commit 6 source keeps QR rendering, recovery codes, disable flow, and MFA audit logging deferred.
- Commit 6 focused `mfa-setup-ui.spec.ts` source covers OWNER setup, ADMIN access, DISPATCHER/TECHNICIAN denial, same-session `/auth/me` confirmation after enable, browser storage privacy, and post-setup login MFA enforcement.
- Commit 5 user-side MFA runtime proof verified Option A login flow and Option S stateless setup for OWNER/ADMIN only.
- Commit 5 user-side MFA runtime proof verified exact focused command `pnpm.cmd --filter web exec playwright test e2e/mfa-totp-auth.spec.ts --workers=1 --reporter=list` with exact reporter result `7 passed (2.7s), 0 skipped, 0 failed`.
- Commit 5 user-side MFA runtime proof verified OWNER MFA setup returns `secret` plus `otpauthUrl`, valid setup TOTP enables MFA with encrypted DB storage, password-only OWNER login returns `mfaRequired` with no normal cookie, invalid TOTP fails with no normal cookie, valid TOTP issues a normal session, reset-required remains higher priority than MFA, and DISPATCHER/TECHNICIAN login remains unchanged.
- Commit 5 user-side MFA runtime proof verified password and TOTP code are not stored in browser storage.
- Commit 5 user-side MFA runtime proof verified the encrypted DB field is populated and not stored as plaintext.
- Commit 5 user-side reset-required regression rerun passed with exact command `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list` and exact result `5 passed (2.4s), 0 skipped, 0 failed`.
- Commit 5 user-side jobs auth regression rerun passed with exact command `pnpm.cmd --filter web exec playwright test e2e/jobs-api-auth.spec.ts --workers=1 --reporter=list` and exact result `7 passed (1.3s), 0 skipped, 0 failed`.
- Unknown-user failures and pre-identification rate-limited attempts remain intentionally unaudited because `AuditLog.entityId` is required and no schema migration or sentinel entity convention was approved.
- In-memory limiter multi-instance risk remains
- MFA recovery codes, SMS/email MFA, MFA audit logging, QR rendering, disable flow, and rollout/enforcement policy remain deferred.
- User-side local/dev verification applied reviewed migration `20260501093000_add_user_password_lifecycle` with Prisma migrate deploy.
- User-side local/dev verification ran bootstrap-owner success path and created smoke owner `bootstrap-owner-smoke@example.com` in `dev-test-branch`.
- Bootstrap-owner safe output confirmed `role=OWNER`, `isActive=true`, and `passwordResetRequired=true`.
- Added script-local bootstrap-owner audit log writes for `OWNER_BOOTSTRAP_CREATED`, `OWNER_BOOTSTRAP_UPDATED`, `OWNER_BOOTSTRAP_REFUSED_DIFFERENT_BRANCH`, and `OWNER_BOOTSTRAP_REFUSED_NON_OWNER`.
- Bootstrap-owner success user writes and audit writes now run in the same Prisma transaction.
- Bootstrap-owner audit metadata is manually constructed from a whitelist: `source`, `result`, `reasonCode`, `branchId`, `targetUserId`, `targetEmail`, `role`, and `passwordResetRequired`.
- Bootstrap-owner audit logging intentionally does not log missing env, placeholder password, production confirmation, missing lifecycle column, or missing Branch refusal paths.
- User-side local/dev bootstrap-owner AuditLog success verification ran `pnpm.cmd --filter api run bootstrap:owner`.
- Bootstrap-owner AuditLog success safe output summary reported `action=created`, `role=OWNER`, `branchId=dev-test-branch`, and `passwordResetRequired=true`.
- Runtime AuditLog verification observed action `OWNER_BOOTSTRAP_CREATED`.
- Runtime AuditLog metadata whitelist check passed.
- Runtime AuditLog forbidden metadata/secrets check reported absent.
- Refusal audit runtime verification was skipped because no safe existing refusal fixture was used.
- No `/auth/login`, frontend, E2E helper, schema, or migration behavior changed in the AuditLog verification record slice.
- No GitHub, remote, or PR action was performed in the AuditLog verification record slice.
- Added schema-only `passwordResetExpiresAt DateTime?` to `User` for future temp-password/reset-required expiry.
- Created migration `20260502093000_add_password_reset_expires_at` but did not apply it to any database.
- The password reset expiry field is nullable, has no default, and is not read by auth runtime logic in this slice.
- No `/auth/login`, frontend, E2E helper, or reset-required runtime behavior changed in the password reset expiry foundation slice.
- Future reset-required API slice must enforce `passwordResetExpiresAt` before the reset-required flow can be production-ready.
- Bootstrap-owner lifecycle guard now requires `passwordResetExpiresAt` before create/update.
- Bootstrap-owner create/update now sets `passwordResetExpiresAt` to 24 hours after the bootstrap run using UTC-safe JavaScript `Date` math.
- Bootstrap-owner create/update keeps `passwordChangedAt=null`; this means the owner is still on a temporary bootstrap password and has not completed reset.
- Bootstrap-owner audit metadata whitelist is unchanged and does not log `passwordResetExpiresAt`.
- Bootstrap-owner expiry runtime success path was not reverified because migration apply and DB mutation were not approved in this slice.
- Added a file-local Node type reference to `apps/api/scripts/bootstrap-owner.ts` so editor TypeScript diagnostics can resolve Node built-ins and `process` for the script excluded from the API tsconfig.
- User-side local/dev migration apply used `pnpm.cmd dlx prisma@6.18.0 migrate deploy --schema prisma/schema.prisma` and applied `20260502093000_add_password_reset_expires_at`.
- User-side local/dev verification did not use db push and did not generate a new migration.
- User-side bootstrap-owner expiry success path ran `pnpm.cmd --filter api run bootstrap:owner` for `bootstrap-owner-expiry-smoke@example.com`.
- Bootstrap-owner expiry safe output reported `action=created`, `role=OWNER`, `branchId=dev-test-branch`, `isActive=true`, and `passwordResetRequired=true`.
- Read-only DB verification confirmed `passwordResetRequiredAt` present, `passwordResetExpiresAt` present, `passwordChangedAt=null`, and expiry delta category `pass`.
- AuditLog verification found `OWNER_BOOTSTRAP_CREATED` for `entityType=User`, matching target user id, with `userId=null`.
- AuditLog `userId=null` is expected because bootstrap-owner runs outside a normal authenticated app session.
- AuditLog metadata whitelist check passed and forbidden metadata/secrets were absent.
- User-side output did not print password, password hash, token, cookie, session, or `DATABASE_URL`.
- `pnpm.cmd run db:generate` failed once with EPERM while renaming a Prisma engine DLL; this is not claimed as passed and is non-blocking for this record because bootstrap-owner, read-only DB verification, API build, web typecheck, and diff checks passed afterward.
- Prerequisite checklist for the next reset-required API slice: schema `passwordResetExpiresAt` exists: yes; bootstrap-owner sets `passwordResetExpiresAt`: yes; migration applied in local/dev: yes; bootstrap-owner expiry runtime verification: PASS; AuditLog metadata whitelist verification: PASS; ready for reset-required API contract slice: yes, with `passwordResetExpiresAt` enforcement as a hard requirement.
- Reset-required OWNER/ADMIN login flow source now withholds normal `airbiz_session` cookies for valid reset-required login challenges.
- Reset-required OWNER/ADMIN login flow source clears stale normal `airbiz_session` cookies on reset-required login challenges and reset-unavailable login attempts after password verification.
- Session-backed identity lookup now rejects reset-required OWNER/ADMIN users so `/auth/me` and `SessionAuthGuard` do not treat stale normal sessions as authenticated app access.
- `/auth/me` source clears stale normal `airbiz_session` cookies when a valid session belongs to a reset-required OWNER/ADMIN user.
- Added source for `POST /auth/required-password-reset/complete` using current temporary password plus new password, with `passwordResetExpiresAt` enforcement, password hash replacement, `passwordResetRequired=false`, `passwordChangedAt=now`, and `passwordResetExpiresAt=null`.
- Added reset-completion source checks for a minimum 12-character new password, difference from the current password, and at least three character classes.
- Added an in-memory reset-completion rate limiter scoped to the reset completion endpoint.
- Reset-completion limiter cleanup/pruning now runs at most once per minute using a module-local `lastPrunedAt` cadence and `Date.now()`.
- Reset-completion limiter cleanup prunes only expired attempts, deletes a key only when no valid attempts remain, and preserves the 5 attempts per 15 minutes limit.
- LoginForm source now handles resetRequired responses with a minimal reset form and requires re-login after reset completion.
- Added focused Commit 2 reset-required E2E spec `apps/web/e2e/reset-required-auth.spec.ts`.
- The reset-required E2E spec covers reset-required login challenge, normal-cookie withholding, browser stale-cookie clearing, browser storage password absence, stale-session `/auth/me` rejection, stale-session `GET /jobs` rejection, protected `/jobs` redirect, reset completion, old temp-password invalidation, new-password re-login, and dispatcher/technician login regression checks.
- The reset-required E2E spec now creates a unique local/dev OWNER fixture internally when safety gates pass, instead of requiring env-provided reset-required owner and stale-cookie fixtures.
- The spec creates the OWNER with `passwordResetRequired=false`, logs in to capture a normal `airbiz_session`, atomically flips the same OWNER to `passwordResetRequired=true`, and uses that original cookie as the stale-session proof input.
- The unique OWNER email pattern is `reset-owner-e2e-${Date.now()}-${random}@example.com`.
- The spec also creates unique local/dev DISPATCHER and TECHNICIAN users with `passwordResetRequired=false` when the same DB safety gate passes, avoiding seed credential dependency for final proof.
- Dispatcher/technician fixture email patterns are `reset-dispatcher-e2e-${Date.now()}-${random}@example.com` and `reset-technician-e2e-${Date.now()}-${random}@example.com`.
- Role enum names `OWNER`, `DISPATCHER`, and `TECHNICIAN` were verified from `prisma/schema.prisma` before wiring fixture creation.
- The spec uses API workspace Prisma/Argon2 dependencies without adding package dependencies or changing package scripts.
- The spec uses best-effort teardown for unique auth users and related AuditLog rows only; shared users and Branch B data are not targeted.
- Dispatcher/technician regression now prefers spec-created unique users and only falls back to env credentials when those env values are present and not placeholder-looking.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Logout UI is not implemented in this slice.
- Public password reset, refresh tokens, and broad audit middleware are not implemented.
- MFA recovery codes, SMS/email MFA, MFA audit logging, QR rendering, disable flow, and rollout/enforcement policy are not implemented in Commit 5.
- Reset-completion limiter cleanup has not been runtime-smoked or E2E verified.
- `JWT_*` and `SESSION_SECRET` placeholder validation is not implemented in the seed script because that script does not read those env vars.
- `JWT_*`, S3 secrets, and `LINE_CHANNEL_ACCESS_TOKEN` are not boot-validated yet because current runtime code does not read them.
- Runtime support for JWT token secrets, S3 object storage secrets, and LINE outbound access token is not implemented in this docs cleanup slice.
- Unknown-user reset failures and pre-identification rate-limited reset attempts are intentionally not audited in Commit 3 because `AuditLog.entityId` is required and no schema migration or sentinel entity convention was approved.
- jobs-api-auth no longer needs dispatcher/technician auth env or Branch B fixture env in source; user-side runtime proof completed with `NODE_ENV=test` and `DATABASE_URL` present without recording or printing the value.

## Remaining Risks
- HIGH: Stale normal-session bypass would remain production-blocking if `/auth/me` or `SessionAuthGuard` stops using DB-backed reset-required state as source of truth.
- MEDIUM: Refusal audit runtime verification was not run. Source-level refusal audit behavior is verified, but different-branch and non-OWNER refusal AuditLog writes are not runtime-proven.
- MEDIUM: Commit 5 adds another in-memory limiter for MFA attempts; multi-instance production risk remains until a durable/shared limiter is designed.
- MEDIUM: `MFA_TOTP_ENCRYPTION_KEY` is now boot-required for API runtime and must be provisioned in local/staging/production without printing or committing the value.
- MEDIUM: Reset-completion rate limiting is in-memory and per process, so multi-instance production risk remains until a durable/shared limiter is designed.
- LOW: `passwordResetExpiresAt` is a schema-only field in this slice because auth logic does not read it yet.
- LOW: `pnpm.cmd run db:generate` failed once with EPERM while renaming a Prisma engine DLL on Windows and should be reverified before production readiness.
- LOW: Bootstrap smoke users, including `bootstrap-owner-smoke@example.com`, `bootstrap-owner-audit-smoke@example.com`, and `bootstrap-owner-expiry-smoke@example.com`, remain local/dev DB residue pending safety-gated cleanup before production readiness.
- LOW: Bootstrap smoke users, including `bootstrap-owner-smoke@example.com` and `bootstrap-owner-audit-smoke@example.com`, remain local/dev DB residue. This is acceptable temporarily for verification traceability and must not be treated as production data.
- Product routes outside `/dashboard`, `/jobs`, `/jobs/[id]`, customer UI routes, and technician workflow routes may still be public because broader route guards are intentionally out of scope for this slice.
- API outage or `/auth/me` failure is treated as unauthenticated for guarded web routes in these first guarded slices.
- Dispatcher jobs branch scoping passed runtime smoke with real local Branch A and Branch B fixture IDs, the older focused Branch B regression E2E passed against local runtime evidence, and Commit 4 now verifies Branch B coverage with self-contained per-run fixtures.
- Dev/test seed users are local/dev DB records and must not be treated as production accounts.
- Dev/test seed success verification mutates only the local/dev seed users after a localhost safety gate.
- Local API boot will fail until untracked local env provides explicit non-placeholder `SESSION_SECRET`, `LINE_CHANNEL_SECRET`, and a base64-encoded 32-byte `MFA_TOTP_ENCRYPTION_KEY` value.
- Branch B smoke fixture data remains local DB state only.
- Stateless signed cookie logout clears the browser cookie but does not provide server-side session revocation.
- Isolated E2E fixtures intentionally accumulate records in the dev database for now.
- Local full-suite E2E depends on using a high enough local rate-limit override or a fresh API runtime.
- Password lifecycle migration has not been applied to production by this repo workflow.
- Password lifecycle fields have no runtime enforcement yet.
- Password reset expiry migration has not been applied to any database by this repo workflow.
- Production reset enforcement and MFA remain deferred.
- Password lifecycle migration has been applied only to the local/dev database reported by user-side verification.
- Bootstrap owner mutation success path was run only in local/dev user-side verification.
- Runtime auth/reset flows now have Commit 3 reset-required AuditLog writes verified by user-side focused reset-required E2E.
- Bootstrap smoke owner remains local/dev database residue.
- Refusal audit runtime verification was not run because no safe existing refusal fixture was used.
- Bootstrap owner audit smoke user `bootstrap-owner-audit-smoke@example.com` remains local/dev database residue.
- Unknown-user and pre-identification rate-limited reset audit rows remain deferred because `AuditLog.entityId` is required and no schema migration or sentinel entity convention was approved.

## Local/Dev Cleanup Plan
- Do not delete bootstrap smoke users or their AuditLog rows until a dedicated local/dev cleanup slice.
- Cleanup must be local/dev-only, safety-gated, and must refuse production.
- Cleanup should use a future operator/test cleanup script or explicit local-only SQL/script run, not a migration.
- Cleanup must account for related AuditLog rows for `bootstrap-owner-smoke@example.com` and `bootstrap-owner-audit-smoke@example.com`.
- Cleanup must also account for related AuditLog rows for `bootstrap-owner-expiry-smoke@example.com`.
- Bootstrap smoke DB residue is acceptable temporarily for verification traceability but must not be treated as production data.

## Safest Next Step
- Keep Commit 5 closed and treat the current focused MFA/reset/jobs E2E reporter output as the latest local/dev runtime proof for this slice.
- If future auth work changes reset-required, dispatcher jobs auth, or TOTP login behavior, rerun the three focused specs from the same local/dev/test PowerShell session before amending status docs again.
- Run the focused reset-required E2E spec only after providing a local/dev/test `DATABASE_URL` in the Playwright process, non-production `NODE_ENV`, and reachable API/Web runtime.
- The focused spec should create unique OWNER, DISPATCHER, and TECHNICIAN fixtures internally when DB safety gate passes; reset-required owner/stale-cookie/dispatcher/technician seed env credentials are no longer required for the preferred proof path.
- The focused spec must verify reset-required login challenge, stale cookie clearing, `/auth/me` stale-session rejection, API `GET /jobs` stale-session rejection, protected `/jobs` redirect, reset completion, old temp password invalidation, new-password re-login, dispatcher normal login and `/auth/me role=DISPATCHER`, and technician normal login and `/auth/me role=TECHNICIAN`.
- If future reset enforcement stops enforcing `passwordResetExpiresAt`, the MEDIUM temp-password-expiry risk returns.

## Latest Verification
- Commit 5 `pnpm.cmd run db:generate` exited with code 0 after adding TOTP MFA schema fields.
- Commit 5 `pnpm.cmd --filter api build` exited with code 0 after adding OWNER/ADMIN TOTP MFA source.
- Commit 5 `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding the minimal LoginForm TOTP step and focused MFA E2E source.
- Commit 5 `pnpm.cmd --filter web exec playwright test e2e/mfa-totp-auth.spec.ts --list` discovered 7 tests in 1 file.
- Commit 5 `git diff --check` exited with code 0 before this status update.
- Commit 5 runtime/env preflight in this process reported `DATABASE_URL_PRESENT=False`, `MFA_TOTP_ENCRYPTION_KEY_PRESENT=False`, `NODE_ENV_PRESENT=False`, API `/health` unreachable, and Web `/login` HTTP 200.
- Commit 5 focused MFA E2E, reset-required E2E, and jobs auth E2E were not run in this process because DB/env/API runtime prerequisites were absent.
- User-side Commit 5 runtime env reported `NODE_ENV=test`, `DATABASE_URL` present for local/dev/test postgres without printing the value, and `MFA_TOTP_ENCRYPTION_KEY` present with length `44` without printing the value.
- User-side Commit 5 API health check returned `http://localhost:4000/health -> HTTP 200`.
- User-side Commit 5 Web health check returned `http://localhost:3000/login -> HTTP 200`.
- User-side Commit 5 focused MFA E2E command: `pnpm.cmd --filter web exec playwright test e2e/mfa-totp-auth.spec.ts --workers=1 --reporter=list`.
- User-side Commit 5 focused MFA E2E result: `7 passed (2.7s), 0 skipped, 0 failed`.
- User-side Commit 5 focused MFA E2E passed these cases: OWNER MFA setup/enable with encrypted storage, password-only `mfaRequired`, invalid TOTP rejection without normal cookie, valid TOTP session issuance, browser storage privacy, DISPATCHER/TECHNICIAN unchanged login, and reset-required priority over MFA.
- User-side Commit 5 focused MFA E2E also verified the encrypted DB field is populated and not plaintext.
- User-side Commit 5 reset-required regression command: `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list`.
- User-side Commit 5 reset-required regression result: `5 passed (2.4s), 0 skipped, 0 failed`.
- User-side Commit 5 jobs auth regression command: `pnpm.cmd --filter web exec playwright test e2e/jobs-api-auth.spec.ts --workers=1 --reporter=list`.
- User-side Commit 5 jobs auth regression result: `7 passed (1.3s), 0 skipped, 0 failed`.
- User-side API health check returned `http://localhost:4000/health -> HTTP 200`.
- User-side Web health check returned `http://localhost:3000/login -> HTTP 200`.
- User-side focused reset-required E2E command: `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list`.
- User-side focused reset-required E2E result: 5 passed (2.1s), 0 skipped, 0 failed.
- The user-side focused reset-required E2E run includes the Commit 3 AuditLog assertions for `PASSWORD_RESET_REQUIRED_LOGIN_CHALLENGE`, `PASSWORD_RESET_COMPLETED`, and `PASSWORD_RESET_FAILED` for an identifiable failure path.
- The user-side focused reset-required E2E run verified AuditLog metadata whitelist/privacy checks: no full email/currentPassword/newPassword/password/passwordHash/session/cookie/token/header/request body in metadata, and `resetExpired` is boolean only.
- Commit 4 `pnpm.cmd --filter api build` exited with code 0 after adding the self-contained jobs E2E fixture source.
- Commit 4 `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding the self-contained jobs E2E fixture source.
- Commit 4 `git diff --check` exited with code 0.
- Commit 4 `git diff --cached --check` exited with code 0.
- Commit 4 user-side runtime proof used `NODE_ENV=test`; `DATABASE_URL` was present, but its value was not recorded or printed.
- Commit 4 user-side API health check returned `http://localhost:4000/health -> HTTP 200`.
- Commit 4 user-side Web health check returned `http://localhost:3000/login -> HTTP 200`.
- Commit 4 user-side jobs E2E command: `pnpm.cmd --filter web exec playwright test e2e/jobs-api-auth.spec.ts --workers=1 --reporter=list`.
- Commit 4 user-side jobs E2E reporter result: `7 passed (1.5s)`.
- Commit 4 user-side jobs E2E verified self-contained Branch A/B fixtures, no seed auth env requirement, no `PLAYWRIGHT_BRANCH_B_*` requirement, branch scope/RBAC assertions, and teardown limited to spec-created rows.
- `pnpm.cmd --filter api build` exited with code 0 after adding the Commit 3 reset-required AuditLog source.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding Commit 3 reset-required AuditLog E2E assertions.
- Commit 3 runtime/env preflight in this process reported `DATABASE_URL_PRESENT=False`, `NODE_ENV_PRESENT=False`, API `GET http://localhost:4000/health` returned `200`, and Web `GET http://localhost:3000/login` returned `200`.
- Focused reset-required E2E with AuditLog assertions was not run in this process because DB fixture setup and read-only AuditLog verification require `DATABASE_URL` in the Playwright process; the proof above is user-side runtime evidence.
- `git show --check HEAD` exited with no output for limiter cleanup commit `b1f441a`.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding `apps/web/e2e/reset-required-auth.spec.ts`.
- `git diff --check` exited with code 0 after adding the focused reset-required E2E spec.
- Runtime preflight `Invoke-WebRequest -UseBasicParsing http://localhost:4000/health -TimeoutSec 5` returned `StatusCode=200`.
- Runtime preflight `Invoke-WebRequest -UseBasicParsing http://localhost:3000/login -TimeoutSec 5` returned `StatusCode=200` and `HasLoginForm=True`.
- Env preflight reported `Present=False` for all checked reset-required, stale-session, dispatcher, and technician E2E fixture env vars in this process, without printing secret values.
- Focused reset-required Playwright E2E was not run because runtime fixture env was absent.
- User-side focused reset-required Playwright run `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1` discovered 5 tests, with 1 failed and 4 skipped.
- The failed user-side test was `normal dispatcher and technician login flows still authenticate`.
- Failure cause was missing dispatcher auth env: `PLAYWRIGHT_AUTH_EMAIL or AUTH_SEED_DISPATCHER_EMAIL is required for E2E auth`.
- Skipped reset-required tests are not pass evidence.
- Local follow-up changed only `apps/web/e2e/reset-required-auth.spec.ts` so missing dispatcher/technician env skips the regression test before calling auth helpers.
- Local follow-up did not rerun focused E2E because reset-required, stale-session, dispatcher, technician, and `DATABASE_URL` env were absent in this process.
- `pnpm.cmd --filter web exec tsc --noEmit`, `git diff --check`, and `git diff --cached --check` exited with code 0 after the local skip-guard follow-up.
- Local self-contained fixture follow-up changed only `apps/web/e2e/reset-required-auth.spec.ts` and status docs.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after replacing env-provided stale-cookie setup with safety-gated unique OWNER fixture setup source.
- Runtime preflight in this process reported `DATABASE_URL Present=False`, `NODE_ENV Present=False`, API `GET http://localhost:4000/health` returned `200`, and Web `GET http://localhost:3000/login` returned `200`.
- Focused reset-required Playwright E2E was not rerun after self-contained fixture refactor because DB fixture setup safety gate could not pass without `DATABASE_URL`.
- Local follow-up verified role enum names `OWNER`, `DISPATCHER`, and `TECHNICIAN` in `prisma/schema.prisma`.
- Local follow-up changed only `apps/web/e2e/reset-required-auth.spec.ts` and status docs so dispatcher/technician proof can use spec-created unique users rather than seed credentials.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding spec-created dispatcher/technician fixture source.
- `git diff --check` exited with code 0 after adding spec-created dispatcher/technician fixture source.
- Non-escalated Playwright run failed with sandbox `spawn EPERM` before producing test results.
- Escalated focused reset-required Playwright run `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1` completed with `5 skipped`.
- The `5 skipped` result is not runtime proof; full Commit 2 proof still requires `5 passed, 0 skipped, 0 failed`.
- `pnpm.cmd --filter api build` exited with code 0 after the reset-required owner login flow source implementation.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after the minimal LoginForm reset UI source implementation.
- `git diff --check` exited with code 0 after the reset-required owner login flow source implementation.
- `git diff --cached --check` exited with code 0 after staging the reset-required owner login flow source implementation.
- Runtime smoke was not run in this process; no DB mutation was performed.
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
- Dev/test auth seed now supports optional `OWNER` and `ADMIN` users from env only.
- Owner/admin seed pairs fail closed when only email or only temp password is provided.
- Dispatcher/technician seed env names are preserved and still required.
- Seed output remains limited to safe identity fields and does not select password hashes.
- E2E auth helper now requires `PLAYWRIGHT_*` or `AUTH_SEED_*` auth env vars and no longer falls back to hardcoded credentials.
- `.env.example` now uses obvious placeholders for auth secrets and temp passwords instead of real-looking password strings.
- Missing owner password seed verification exited with code 1 and a non-secret error.
- Production refusal seed verification exited with code 1 for `NODE_ENV=production`.
- Local seed verification exited with code 0 and created/updated owner, admin, dispatcher, and technician seed users from env-only credentials.
- Owner login smoke returned `200` and `/auth/me` returned `role=OWNER`, `branchId=dev-test-branch`.
- `pnpm.cmd --filter api build` exited with code 0 after adding the Branch B jobs API E2E regression.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding the Branch B jobs API E2E regression.
- `git diff --check` exited with code 0 after adding the Branch B jobs API E2E regression.
- `git diff --cached --check` exited with code 0 after adding the Branch B jobs API E2E regression.
- Commit `f4b9cc8 Automate jobs branch scope regression` added the focused Branch B jobs API E2E regression.
- User-side focused Branch B regression E2E passed with command `pnpm.cmd --filter web exec playwright test e2e/jobs-api-auth.spec.ts --grep "enforces Branch A dispatcher scope against explicit Branch B fixture records" --workers=1`.
- The focused Branch B regression result was `1 test passed`.
- The focused Branch B regression used an `OWNER` actor in `dev-test-branch`; no secrets were recorded.
- Full `jobs-api-auth.spec.ts` was not rerun as a whole in that successful pass.
- `pnpm.cmd --filter api build` exited with code 0 after adding seed placeholder rejection.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding seed placeholder rejection.
- `git diff --check` exited with code 0 after adding seed placeholder rejection.
- `git diff --cached --check` exited with code 0 after adding seed placeholder rejection.
- Placeholder seed rejection verification exited with code 1 and reported `OWNER_TEMP_PASSWORD contains a placeholder value` without printing password values, password hashes, session values, tokens, or database URL output.
- Non-placeholder seed verification exited with code 0 after a local/dev safety gate refused production mode and non-local database hosts; output remained limited to safe identity fields.
- Direct ConfigModule validation checks verified placeholder `SESSION_SECRET`, too-short `SESSION_SECRET`, placeholder `LINE_CHANNEL_SECRET`, and too-short `LINE_CHANNEL_SECRET` all fail closed with non-secret env-name errors.
- Direct ConfigModule validation with generated process values for `SESSION_SECRET` and `LINE_CHANNEL_SECRET` passed without printing values.
- `pnpm.cmd --filter api build` exited with code 0 after adding runtime secret validation.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding runtime secret validation.
- `git diff --check` exited with code 0 after adding runtime secret validation.
- `git diff --cached --check` exited with code 0 after adding runtime secret validation.
- Long-running API startup was not run by the agent; local dev server may still fail until the user's untracked `.env` has explicit non-placeholder runtime secrets.
- `pnpm.cmd --filter api build` exited with code 0 after clarifying reserved env placeholders.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after clarifying reserved env placeholders.
- `git diff --check` exited with code 0 after clarifying reserved env placeholders.
- `git diff --cached --check` exited with code 0 after clarifying reserved env placeholders.
- User-side seed auth verification ran successfully before the full jobs API auth E2E.
- User-side owner preflight login succeeded with `role=OWNER` and `branchId=dev-test-branch`.
- User-side technician preflight login succeeded with `role=TECHNICIAN` and `branchId=dev-test-branch`.
- User-side full jobs API auth E2E passed with command `pnpm.cmd --filter web exec playwright test e2e/jobs-api-auth.spec.ts --workers=1`.
- Full jobs API auth E2E result was `7 passed (1.6s)`.
- User-side cleanup removed Playwright output and generated TypeScript build info after verification.
- User-side `pnpm.cmd --filter api build`, `pnpm.cmd --filter web exec tsc --noEmit`, `git diff --check`, and `git diff --cached --check` passed after the full jobs API auth E2E.
- `pnpm.cmd --filter api build` exited with code 0 after adding schema-only password lifecycle fields.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding schema-only password lifecycle fields.
- `git diff --check` exited with code 0 after adding schema-only password lifecycle fields.
- Migration file `prisma/migrations/20260501093000_add_user_password_lifecycle/migration.sql` was created but not applied to any database.
- `pnpm.cmd --filter api build` exited with code 0 after adding `bootstrap-owner`.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding `bootstrap-owner`.
- Missing env bootstrap refusal exited with code 1 and reported `BOOTSTRAP_OWNER_EMAIL is required`.
- Placeholder password bootstrap refusal exited with code 1 and reported `BOOTSTRAP_OWNER_TEMP_PASSWORD contains a placeholder value`.
- Production guard bootstrap refusal exited with code 1 and reported `BOOTSTRAP_OWNER_ALLOW_PRODUCTION confirmation is required when NODE_ENV=production`.
- Lifecycle column guard was not run directly because doing so safely would require valid DB env and a guaranteed-missing Branch id; the script checks columns before any write.
- User-side command `pnpm.cmd dlx prisma@6.18.0 migrate deploy --schema prisma/schema.prisma` applied migration `20260501093000_add_user_password_lifecycle` to local/dev; no new migration was generated and db push was not used.
- User-side command `pnpm.cmd --filter api run bootstrap:owner` exited successfully in local/dev with safe output: `action=created`, `email=bootstrap-owner-smoke@example.com`, `role=OWNER`, `branchId=dev-test-branch`, `isActive=true`, and `passwordResetRequired=true`.
- User-side verification reported no password, password hash, token, cookie, session, or `DATABASE_URL` output.
- User-side `pnpm.cmd --filter api build`, `pnpm.cmd --filter web exec tsc --noEmit`, `git diff --check`, and `git diff --cached --check` exited with code 0 after local/dev migration/bootstrap verification.
- User-side generated TypeScript build info was removed and final `git status --short` had no output.
- User-side local/dev safety gate for bootstrap-owner AuditLog verification reported `DATABASE_URL present=True`, `NODE_ENV=development`, and local/dev DB confidence `high` without printing `DATABASE_URL`.
- User-side command `pnpm.cmd --filter api run bootstrap:owner` exited successfully for `bootstrap-owner-audit-smoke@example.com` with safe output: `action=created`, `role=OWNER`, `branchId=dev-test-branch`, and `passwordResetRequired=true`.
- User-side temp verification script found the target user with `role=OWNER`, `branchId=dev-test-branch`, and `passwordResetRequired=true`.
- User-side temp verification script found an AuditLog row with action `OWNER_BOOTSTRAP_CREATED`.
- User-side temp verification script reported `METADATA_WHITELIST_CHECK pass`.
- User-side temp verification script reported `FORBIDDEN_METADATA_KEYS_ABSENT yes`.
- User-side temp verification script reported `NO_SECRET_VALUES_PRINTED yes`.
- Refusal audit runtime verification was skipped because no safe existing refusal fixture was used.
- User-side `pnpm.cmd --filter api build`, `pnpm.cmd --filter web exec tsc --noEmit`, `git diff --check`, and `git diff --cached --check` produced no error output after AuditLog verification.
- User-side cleanup removed the temporary verification script and generated TypeScript build info.
- Final `git status --short` after generated-file cleanup had no output.
- Post-commit audit of `a7b2ffc Record bootstrap owner audit verification` inspected the docs-only commit with `git show --check a7b2ffc` and `git show --stat --oneline a7b2ffc`.
- Post-commit audit confirmed `a7b2ffc` changed only `docs/status/current-status.md` and `docs/status/work-log.md`.
- This process could not run fresh read-only DB verification because `DATABASE_URL` was not visible in the process and local/dev DB confidence was low.
- Current DB evidence remains the prior user-side verification for `OWNER_BOOTSTRAP_CREATED`, metadata whitelist pass, and forbidden metadata/secrets absent.
- Post-commit audit verdict is PASS WITH RISK because fresh read-only DB verification was skipped in this process.
- No `/auth/login`, frontend, E2E helper, schema, or migration behavior changed in this risk classification update.
- No GitHub, remote, or PR action was performed in this risk classification update.
- `pnpm.cmd --filter api build` exited with code 0 after adding schema-only `passwordResetExpiresAt`.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding schema-only `passwordResetExpiresAt`.
- `git diff --check` exited with code 0 after adding schema-only `passwordResetExpiresAt`.
- `git diff --cached --check` exited with code 0 after adding schema-only `passwordResetExpiresAt`.
- `pnpm.cmd --filter api build` exited with code 0 after updating bootstrap-owner reset expiry source.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after updating bootstrap-owner reset expiry source.
- `git diff --check` exited with code 0 after updating bootstrap-owner reset expiry source.
- `git diff --cached --check` exited with code 0 after updating bootstrap-owner reset expiry source.
- `pnpm.cmd --filter api build` exited with code 0 after adding the bootstrap-owner file-local Node type reference.
- `pnpm.cmd --filter web exec tsc --noEmit` exited with code 0 after adding the bootstrap-owner file-local Node type reference.
- `git diff --check` exited with code 0 after adding the bootstrap-owner file-local Node type reference.
- `git diff --cached --check` exited with code 0 after adding the bootstrap-owner file-local Node type reference.
- User-side safety gate for bootstrap-owner expiry verification reported `DATABASE_URL present=True`, `NODE_ENV=development`, and local/dev DB confidence `high` without printing `DATABASE_URL`.
- User-side migration deploy output reported `Applying migration 20260502093000_add_password_reset_expires_at` and `All migrations have been successfully applied.`
- User-side `pnpm.cmd run db:generate` failed once with EPERM while renaming a Prisma engine DLL; db generate is not recorded as passed.
- User-side bootstrap-owner expiry verification safe output reported `action=created`, `email=bootstrap-owner-expiry-smoke@example.com`, `role=OWNER`, `branchId=dev-test-branch`, `isActive=true`, and `passwordResetRequired=true`.
- User-side read-only DB verification reported `VERIFY_USER role=OWNER branchId=dev-test-branch passwordResetRequired=true`.
- User-side read-only DB verification reported `RESET_TIMES requiredAtPresent=true expiresAtPresent=true passwordChangedAtNull=true`.
- User-side read-only DB verification reported `EXPIRY_DELTA_CATEGORY pass`.
- User-side read-only DB verification reported `AUDIT_ROW found=yes action=OWNER_BOOTSTRAP_CREATED entityType=User entityIdMatches=true userIdIsNull=true`.
- User-side read-only DB verification reported `METADATA_WHITELIST_CHECK pass`, `FORBIDDEN_METADATA_KEYS_ABSENT yes`, and `NO_SECRET_VALUES_PRINTED yes`.
- User-side `pnpm.cmd --filter api build`, `pnpm.cmd --filter web exec tsc --noEmit`, `git diff --check`, and `git diff --cached --check` exited with code 0 after bootstrap-owner expiry verification.
- User-side generated TypeScript build info was removed and final `git status --short` had no output.
