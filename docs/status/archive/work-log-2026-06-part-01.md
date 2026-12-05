# Work Log Archive 2026-06

## 2026-06-01 - Public payment endpoint rate limiting

- Added endpoint-specific public payment rate limiting only for `GET /public/invoices/:token` and `POST /public/invoices/:token/payment-slips/upload`.
- Files changed: `apps/api/src/main.ts`, `apps/api/src/invoices/public-payment-rate-limit.ts`, `apps/web/e2e/payments/customer-payment-link-api.spec.ts`, `apps/web/e2e/helpers/customer-payment-link-api/cases-rate-limit.ts`, `apps/web/e2e/helpers/customer-payment-link-api/index.ts`, `apps/web/e2e/helpers/customer-payment-link-api/safety.ts`.
- The limiter is registered before upload parsing for the public upload route, returns a generic 429 response, uses `express-rate-limit` `ipKeyGenerator`, and hashes the public token before including it in the limiter key.
- Validation: `git diff --check` exit 0; line-limit/context-budget/auto-cleanup checks were report-only; web TypeScript noEmit exit 0; API build exit 0; accepted user-shell focused payment E2E returned 10 passed.
- No staff payment review API change, payment state transition change, auto-paid, auto-reconcile, OCR, bank API, gateway, real LINE sending, worker, scheduler, deployment, secrets, status-sync loop, staging proof, or pilot proof is included. PR #157 is merged to `main` at `f077eebaa76deb305396ebcfc8f20ac1aeb34263`; Full E2E proof was accepted later at 158 passed, failed=0, skipped=0, did-not-run=0, exitCode=0.

## 2026-06-01 - Technician fixture branch alignment

- Fixed the technician job E2E fixture so isolated customer/job records are created in the authenticated technician branch instead of the default dispatcher branch.
- Files changed: `apps/web/e2e/helpers/test-fixtures.ts`.
- This keeps the public payment rate-limit implementation unchanged and does not change production technician API/auth/schema, payment state transitions, deployment, secrets, or real customer data behavior.
- Accepted focused proof from user PowerShell: direct Playwright focused technician run used `--workers=1`, reported `Running 8 tests using 1 worker`, and returned 8 passed, failed=0, skipped=0, did-not-run=0.
- Earlier payment limiter focused proof remains accepted: `apps/web/e2e/payments/customer-payment-link-api.spec.ts` returned 10 passed.
- Local static validation before commit returned `git diff --check` exit 0, web TypeScript noEmit exit 0, line-limit report-only `over-limit=65`, and context-budget report-only `OK=511, WARN=3, HIGH WARN=0`; `scripts/auto-cleanup.ps1` was not run because approval review blocked the mutating cleanup helper.
- PR #157 is merged to `main` at `f077eebaa76deb305396ebcfc8f20ac1aeb34263`; accepted Full E2E proof was recorded later at 158 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with no staging/pilot proof claimed.

## 2026-06-02 - Dispatcher actor/session explicit E2E fix

- Made dispatcher-intended E2E tests explicitly re-authenticate the shared API request as dispatcher after `createIsolatedTechnicianJobFixture(request)`.
- Files changed: `apps/web/e2e/jobs/job-detail-readonly.spec.ts`, `apps/web/e2e/technicians/technician-api-auth.spec.ts`.
- Accepted user-shell focused proof: `pnpm.cmd --dir apps/web exec playwright test --workers=1 --reporter=list e2e/jobs/job-detail-readonly.spec.ts e2e/technicians/technician-api-auth.spec.ts` returned 6 passed, failed=0, skipped=0, did-not-run=0.
- Local static validation before commit returned `git diff --check` exit 0, web TypeScript noEmit exit 0, line-limit report-only `over-limit=65`, context-budget report-only `OK=511, WARN=3, HIGH WARN=0`, and `scripts/auto-cleanup.ps1` report-only with no files modified.
- PR #157 is merged to `main` at `f077eebaa76deb305396ebcfc8f20ac1aeb34263`; accepted Full E2E proof was recorded later at 158 passed, failed=0, skipped=0, did-not-run=0, exitCode=0. No production API/auth/schema, payment limiter, deployment, secrets, diagnostics, assertion weakening, staging proof, or pilot proof is included.
- Added package script `security:audit:prod:enforce`
- Command is `powershell -ExecutionPolicy Bypass -File scripts/dependency-audit.ps1 -ProdOnly`
- Existing report-only scripts remain unchanged. No audit was run. No dependencies, lockfile, source, test, deployment, or secrets changes.
- Note: Future ENFORCEMENT_PASS requires separate user approval to run `pnpm.cmd run security:audit:prod:enforce`

## 2026-06-03 - PR 158 post-merge status

- Recorded PR #158 as merged into `main` with `security:audit:prod:enforce` now part of the main baseline.
- Kept the report-only audit scripts unchanged and preserved the boundary that no audit was run and no `ENFORCEMENT_PASS` is claimed.
- Kept the post-merge report as a separate docs commit, matching the PR #157 reporting pattern, and removed the co-author trailer from the PR #158 commit body.
- This docs commit changes only `docs/status/current-status.md` and `docs/status/work-log.md`; no package, script, source, test, fixture, deployment, or secrets files are changed.

## 2026-06-03 - Prod enforcement audit proof

- Recorded user PowerShell proof that `security:audit:prod:enforce` returned `ENFORCEMENT_PASS`.
- Evidence: report-only `False`, result `PASS`, pnpm audit exit code `0`, `AUDIT_EXIT_CODE: 0`, and no advisories found at audit-level low for prod mode.
- `security:audit:all` remains PASS from accepted evidence.
- Files changed: `docs/status/current-status.md`, `docs/status/work-log.md`.
- No package, lockfile, source, test, fixture, deployment, or secrets files changed; no audit rerun, E2E, staging proof, pilot proof, deploy readiness, commit to `main`, merge, or auto-merge is included.

## 2026-06-03 - Upload-root recovery evidence checklist

- Added docs-only operator evidence checklist fields for upload-root persistence, paired PostgreSQL plus upload-root backup artifacts, isolated restore target labels, restored `payment-slips/` and `job-photos/` sample checks, permissions, backup protection, and pass/fail criteria.
- Files changed: `docs/pilot-upload-storage-gate.md`, `docs/pilot-backup-restore-gate.md`, `docs/pilot-rehearsal-prerequisite-audit.md`, `docs/status/work-log.md`.
- No source code, scripts, runtime/app start, secrets/env access, audit, E2E, deploy, push, PR, or merge is included.

## 2026-06-03 - Pilot env CORS cookie evidence checklist

- Added docs-only operator evidence checklist fields for fixed pilot Web/API origins, CORS allowlist decision, HTTPS/TLS proof, production secure-cookie review, separate staging/pilot DB and upload-root labels, protected env/secret storage proof, no-secret-values review, operator/date fields, and pass/fail criteria.
- Files changed: `docs/pilot-secrets-env-gate.md`, `docs/pilot-rehearsal-prerequisite-audit.md`, `docs/status/current-status.md`, `docs/status/work-log.md`.
- No source code, scripts, runtime/app start, secrets/env access, audit, E2E, deploy, push, PR, or merge is included.

## 2026-06-03 - Staff notification events read API

- Added protected API-only `GET /notifications/events` for OWNER/ADMIN staff to list latest branch-scoped `NotificationEvent` metadata.
- The endpoint selects metadata only: id, type, entityType, entityId, status, timestamps, processedAt, errorMessage, and createdByUserId. It does not return raw `payloadJson`, `dedupeKey`, branch-wide public data, LINE tokens, payment URLs, object keys, or storage paths.
- Added safe `status` and `type` filters plus limit handling with default 50 and hard max 100.
- Added focused E2E coverage for unauthenticated rejection, non-OWNER/ADMIN rejection, OWNER/ADMIN access, branch scope, raw-payload omission, no status mutation, and no public endpoint.
- Updated the existing payment notification outbox safety gate with exact paths for this slice and exact untracked-file status parsing; broad/obsolete allowlist entries were removed instead of broadening the gate.
- Files changed: `apps/api/src/app.module.ts`, `apps/api/src/notifications/notification-events.controller.ts`, `apps/api/src/notifications/notification-events-read.service.ts`, `apps/web/e2e/notifications/notification-events-api-auth.spec.ts`, `apps/web/e2e/helpers/notification-events-api-auth/*`, `apps/web/e2e/helpers/payment-notification-outbox/safety.ts`, `docs/status/current-status.md`, and `docs/status/work-log.md`.
- Local/static validation: `git diff --check` exit 0; `scripts/check-line-limit.ps1` exit 0 report-only with `over-limit=68`; `scripts/check-context-budget.ps1` exit 0 report-only with `OK=524, WARN=3, HIGH WARN=0`; `scripts/auto-cleanup.ps1` exit 0 report-only with no files modified; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0; `pnpm.cmd --dir apps/api run build` exit 0 with `nest build`.
- Accepted user PowerShell focused proof: `pnpm.cmd --dir apps/web exec playwright test --workers=1 --reporter=list e2e/notifications/notification-events-api-auth.spec.ts` returned 5 passed in 1.4s with no skipped tests shown.
- Accepted user PowerShell regression proof: first `payment-notification-outbox.spec.ts` rerun hit a transient Prisma engine connection error; the second rerun returned 7 passed in 1.7s with no skipped tests shown.
- Accepted user PowerShell full Playwright direct-run proof: `pnpm.cmd --filter web exec playwright test --workers=1 --reporter=list` showed `Running 163 tests using 1 worker` and `163 passed (1.2m)`; no failed/skipped/did-not-run were shown in the provided Playwright summary.
- No real LINE sending, worker/scheduler/retry/backoff/dead-letter behavior, NotificationEvent processing/status mutation, public endpoint, payment/invoice/job state transition change, audit/deploy, runtime start by agent, push, PR, merge, secrets/env value access, or real customer data use is included.
- Full Playwright direct-run proof is local-only; no staging/pilot/production readiness is claimed.

## 2026-06-03 - Backup restore operator runbook

- Added docs-only backup/restore operator runbook for controlled pilot planning.
- Files changed: `docs/pilot-backup-restore-runbook.md`, `docs/pilot-backup-restore-gate.md`, `docs/pilot-rehearsal-prerequisite-audit.md`, `docs/status/current-status.md`, and `docs/status/work-log.md`.
- The runbook keeps proof fields blank/evidence-required and records labels only for PostgreSQL backup artifacts, upload-root artifacts, isolated restore targets, owner/operator fields, sample `payment-slips/` and `job-photos/` restore checks, permissions, backup protection, and pass/fail criteria.
- No scripts, source code, runtime/app start, secrets/env access, audit, E2E, deploy, push, PR, or merge is included.
- Real customer data remains BLOCKED and controlled pilot rehearsal remains NO-GO.
- Next step: operator must perform and record the restore drill with allowed labels/proof references only before any READY claim.

## 2026-06-03 - PaymentIntent expiry event design note

- Added docs-only design guidance for deferred `PAYMENT_INTENT_EXPIRED` notification eventing.
- Files changed: `docs/payments/payment-intent-expiry-event-design.md`, `docs/payments/payment-trust-reconciliation-roadmap.md`, `docs/status/current-status.md`, and `docs/status/work-log.md`.
- The design note defines future internal outbox semantics, dedupe key guidance, payload allowlist/forbidden fields, hard boundaries, and future implementation gates.
- No source code, Prisma schema, enum, migration, producer, runtime/app start, secrets/env access, audit, E2E, deploy, push, PR, merge, real LINE sending, worker/scheduler/retry/backoff/dead-letter behavior, NotificationEvent processing/status mutation, or payment/invoice/job state transition change is included.
- Real customer data remains BLOCKED and staging/pilot/production readiness is not claimed.
- Next step: require a separate approved schema/code design gate before any implementation of `PAYMENT_INTENT_EXPIRED`.
