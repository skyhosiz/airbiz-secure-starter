# Current Project Status

Updated: 2026-05-14

## Current Checkpoint

- Current branch for this work: `refactor/slice-5c-d-p-mfa-totp-auth`.
- Base state before this refactor slice: clean `main` at `6fa4609 Reduce reset-required auth E2E spec size`.
- Current scope is Slice 5C-D-P MFA TOTP auth E2E spec body reduction:
  - split `apps/web/e2e/mfa-totp-auth.spec.ts` from 605 lines to a 38-line spec shell
  - add focused helper modules under `apps/web/e2e/helpers/mfa-totp-auth/`
  - add exact dirty-path safety metadata required for MFA TOTP auth helper paths
  - keep auth, MFA/TOTP, encrypted secret, session/cookie, browser storage, reset-required priority, dispatcher/technician login, and cleanup fallback behavior unchanged
  - reduce report-only line-limit inventory from 73 to 72 over-limit files
  - keep `scripts/check-line-limit.ps1 -Enforce` disabled
- `v1.0.0-demo` is the original Airbiz Service OS v1 Demo Release tag and must not be moved.
- No API/schema/prisma/package behavior change is included.

## Product Baseline

- Customer Payment Portal foundation is merged:
  - staff generate/copy/revoke payment links
  - public `/pay/[token]`
  - public slip upload by token
  - staff protected slip viewing
  - staff verification/rejection
  - full customer payment happy-path E2E coverage
- Slip evidence storage hardening is merged.
- Payment Trust & Auto Reconciliation roadmap is merged.
- Payment Intent foundation is merged as expected-payment metadata for the existing staff payment-link lifecycle.
- Staff pending payment review queue is merged.
- Payment review service, payment intent lifecycle service, payment link lifecycle service, payment slip storage service, and shared payment E2E helper extraction are merged.

## Payment Trust Rules

- Slip image is evidence only.
- Payment Intent is expected-payment metadata only.
- Notification events are internal audit/outbox metadata only.
- Notification events are not delivery proof and are not payment proof.
- Public upload remains `PENDING_VERIFICATION` only.
- Invoice `PAID` still requires staff verification.
- Payment Intent does not prove money arrived and does not auto-mark invoices `PAID`.
- Future trusted source of truth should be a bank/payment-gateway-confirmed transaction.
- Uncertain cases must fail closed into manual review instead of marking an invoice `PAID`.
- No real LINE sending, external provider call, worker/scheduler, public event API, bank/payment gateway, webhook receiver, PromptPay QR generation, OCR, auto-paid behavior, matching engine, full exception queue, public slip viewing, schema/migration, or storage migration is included in the current milestone.

## Latest Proof

- Slice 5C-D-P MFA TOTP auth spec reduction validation:
  - `git diff --check`: passed.
  - `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json`: passed.
  - `scripts/check-line-limit.ps1`: passed report-only; over-limit count is 72.
  - `scripts/check-context-budget.ps1`: passed warning-only with HIGH WARN 0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - Agent focused E2E skipped because `DATABASE_URL` was missing and is not counted as a pass.
  - Focused MFA TOTP auth E2E proof from user shell: 7 passed in 2.0s.
  - Full Playwright suite proof from user shell: 133 passed in 59.0s.
  - No behavior change; `scripts/check-line-limit.ps1 -Enforce` remains disabled.
- Invoice/payment UI E2E failure triage patch validation:
  - `git diff --check`: passed after app/test/status/shared-allowlist edits.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed before E2E allowlist edits.
  - `pnpm.cmd --filter web exec tsc --noEmit`: retry after shared allowlist helper edits was blocked by approval-review timeout.
  - `pnpm.cmd --filter web lint`: blocked by existing `next lint` project-dir behavior, not used as proof.
  - First targeted Playwright runtime verification attempt by user skipped 17/17 tests before allowlist update because safety gates blocked dirty files.
  - Targeted invoice/payment UI E2E verification passed after allowlist/helper patch:
    - `pnpm.cmd --filter web exec playwright test apps/web/e2e/invoice-create-ui.spec.ts apps/web/e2e/invoices-ui.spec.ts apps/web/e2e/customer-payment-happy-path.spec.ts apps/web/e2e/pending-payment-review-queue.spec.ts --workers=1 --reporter=list`: 17 passed, 0 failed, 0 skipped.
    - Residual risk: `invoices-ui` reported cleanup warning; fixture delete was incomplete and created users were deactivated.
  - Full Playwright suite attempt before central safety-gate patch did not pass: 56 passed, 73 skipped, 3 did not run, 1 failed because unrelated specs still blocked the focused dirty paths through their fixture safety gates.
  - `git diff --check`: passed after central exact-path safety-gate patch.
  - `pnpm.cmd --filter web exec tsc --noEmit`: retry after central exact-path safety-gate patch was blocked by approval-review timeout.
  - Full Playwright suite verification passed from user-run screenshot:
    - `pnpm.cmd --filter web exec playwright test --workers=1 --reporter=list`: 133 passed, 0 failed, 0 skipped.
- R5 merged at `4117ae1 chore(test): extract shared payment e2e helpers`.
- R5 local proof before merge:
  - `git diff --check`: passed.
  - `git diff --cached --check`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - focused E2E total: `41 passed, 0 failed, 0 skipped`.
- R6 docs cleanup validation passed:
  - `git diff --check`: passed with line-ending warning for the appended archive file.
  - `scripts/check-context-budget.ps1`: passed warning-only with status docs back to OK thresholds.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `git status --short`: docs-only changes in `docs/status/archive/2026-05.md`, `docs/status/current-status.md`, and `docs/status/work-log.md`.
- Reset-required auth helper extraction validation passed:
  - `git diff --check`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list`: `5 passed, 0 failed, 0 skipped`.
- Reset-required fixture helper extraction validation passed:
  - `git diff --check`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list`: `5 passed, 0 failed, 0 skipped`.
- Reminders API auth assertion cleanup validation passed:
  - `git diff --check origin/main..HEAD`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `pnpm.cmd --filter web exec playwright test e2e/reminders-api-auth.spec.ts --workers=1 --reporter=list`: `4 passed, 0 failed, 0 skipped`.
- Jobs API auth E2E helper reuse validation passed:
  - `git diff --check origin/main..HEAD`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `pnpm.cmd --filter web exec playwright test e2e/jobs-api-auth.spec.ts --workers=1 --reporter=list`: `7 passed, 0 failed, 0 skipped`.
- Customer payment link API E2E primitive reuse validation passed:
  - `git diff --check`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `pnpm.cmd --filter web exec playwright test e2e/customer-payment-link-api.spec.ts --workers=1 --reporter=list`: `9 passed, 0 failed, 0 skipped`.
- Payment-intent-foundation E2E primitive helper reuse validation passed:
  - `git diff --check`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `pnpm.cmd --filter web exec playwright test e2e/payment-intent-foundation.spec.ts --workers=1 --reporter=list`: `6 passed, 0 failed, 0 skipped`.
- Invoices API auth E2E primitive helper reuse validation passed:
  - `git diff --check`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `pnpm.cmd --filter web exec playwright test e2e/invoices-api-auth.spec.ts --workers=1 --reporter=list`: `7 passed, 0 failed, 0 skipped`.
- Staff pending payment review operational flags validation passed:
  - `git diff --check`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: OK=179, WARN=14, HIGH WARN=0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `pnpm.cmd --filter web exec playwright test e2e/pending-payment-review-queue.spec.ts --workers=1 --reporter=list`: `5 passed, 0 failed, 0 skipped`.
  - `pnpm.cmd --filter web exec playwright test e2e/invoices-api-auth.spec.ts --workers=1 --reporter=list`: `7 passed, 0 failed, 0 skipped`.
  - `pnpm.cmd --filter web exec playwright test e2e/customer-payment-link-api.spec.ts --workers=1 --reporter=list`: `9 passed, 0 failed, 0 skipped`.
  - `pnpm.cmd --filter web exec playwright test e2e/payment-intent-foundation.spec.ts --workers=1 --reporter=list`: `6 passed, 0 failed, 0 skipped`.

## Active Risks

- Payment automation, OCR, bank API/payment gateway claims, PromptPay QR generation, public slip viewing, and auto-paid behavior remain deferred.
- Actual staging/business-use deployment remains blocked until notification strategy, monitoring/alerting plan, persistent slip storage, hosting target, domains, CORS/cookie strategy, TLS, secrets handling, backup/restore alert path, account separation, and access restriction are decided.
- Endpoint-specific public rate limiting, real LINE sending, notification worker/scheduler, production object storage, and Payment Trust implementation remain future work.
- Generated E2E artifacts should remain unstaged and cleaned after local runs.
- Actual screenshot image files are not included yet; `docs/screenshots-checklist.md` is a manual capture checklist.
- Broader E2E line-count cleanup remains explicitly deferred to separate discovery/PRs.
- `apps/web/e2e/reset-required-auth.spec.ts` was reduced from 1126 to 626 lines and remains above the warning threshold, but no longer above the high-warning threshold.
- `apps/web/e2e/reminders-api-auth.spec.ts` is now a short spec shell after Slice 5C-D-G and is no longer an over-limit E2E spec.
- `apps/web/e2e/jobs-api-auth.spec.ts` is now a short spec shell after Slice 5C-D-H and is no longer an over-limit E2E spec.
- `apps/web/e2e/reports-service-jobs-summary.spec.ts` is now a short spec shell after Slice 5C-D-I and is no longer an over-limit E2E spec.
- `apps/web/e2e/invoice-create-ui.spec.ts` is now a short spec shell after Slice 5C-D-J and is no longer an over-limit E2E spec.
- `apps/web/e2e/invoices/invoices-ui.spec.ts` is now a short spec shell after Slice 5C-D-L and is no longer an over-limit E2E spec.
- `apps/web/e2e/mfa-setup-ui.spec.ts` is now a short spec shell after Slice 5C-D-M and is no longer an over-limit E2E spec.
- `apps/web/e2e/customer-payment-link-api.spec.ts` was reduced from direct 792 to 759 lines and has context-budget count 668 lines, remaining above the warning threshold but not above the high-warning threshold.
- `apps/web/e2e/payment-intent-foundation.spec.ts` was reduced from direct 767 to 734 lines and has context-budget count 650 lines, remaining above the warning threshold but not above the high-warning threshold.
- `apps/web/e2e/invoices-api-auth.spec.ts` was reduced from direct 738 to 706 lines and has context-budget count 626 lines, remaining above the warning threshold but not above the high-warning threshold.
- `apps/web/e2e/pending-payment-review-queue.spec.ts` is now 592 context-budget lines after adding operational flag coverage, remaining above the warning threshold but not above the high-warning threshold.

## Archive Pointers

- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.

## Safest Next Step

- Open a draft PR for Slice 5C-D-N only; do not start the next line-limit slice until this PR is finalized.

## 2026-05-13 - Slice 5A line-limit inventory

Status: inventory/enforcement tooling added, not wired to block hooks yet.

- Added report-only `scripts/check-line-limit.ps1` with opt-in `-Enforce` mode for the 100-line target.
- Current inventory reports 95 files over 100 physical lines; enforcement must remain opt-in until follow-up slices split existing files.
- Updated context budget policy to document the 100-line target and staged enforcement rule.

## 2026-05-13 - Slice 5B-A payment fixture factory split

Status: validated locally and ready for draft PR.

- Split `payment-e2e-fixture-factory.ts` into focused helper modules while keeping the original file as an 8-line facade.
- All new payment fixture helper modules are under 100 physical lines; line-limit inventory reduced from 95 to 94 over-limit files.
- Validation completed: `git diff --check`, web TypeScript check, line-limit report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused payment E2E 13 passed, and full Playwright E2E 133 passed.
- Residual risk: existing `invoices-ui` cleanup warning remains intentionally out of scope.

## 2026-05-13 - Slice 5B-B payment E2E helper domain folders

Status: validated locally and ready for draft PR.

- Organized customer payment happy path, invoices UI, and pending payment review queue helpers into domain folders with short compatibility facades.
- Added an E2E helper organization rule to keep future multi-file helper domains under `apps/web/e2e/helpers/<domain>/` with short `index.ts` facades.
- Line-limit inventory reduced from 94 to 91 over-limit files; all new payment helper modules are under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, line-limit report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused payment E2E 13 passed, and full Playwright E2E 133 passed.
- Residual risk: existing `invoices-ui` cleanup warning remains intentionally out of scope.

## 2026-05-13 - Slice 5C-A payment E2E spec domain move

Status: validated locally and ready for draft PR.

- Moved selected payment/invoice E2E specs into domain folders under `apps/web/e2e/payments/` and `apps/web/e2e/invoices/`.
- Updated payment safety allowlists for the moved spec paths.
- Line-limit inventory reduced from 91 to 90 over-limit files; `customer-payment-happy-path.spec.ts` is now 95 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, line-limit report-only, context budget HIGH WARN 0, auto-cleanup report-only, and full Playwright E2E 133 passed.
- Residual risk: `pending-payment-review-queue.spec.ts` and `invoices-ui.spec.ts` remain known legacy over-limit files for later slices.

## 2026-05-13 - Slice 5C-B payment E2E spec domain move

Status: validated locally and ready for draft PR.

- Moved selected customer payment page, staff payment link controls, and payment slip storage E2E specs under `apps/web/e2e/payments/`.
- Updated payment safety allowlists for the moved spec paths.
- Line-limit inventory remains 90 over-limit files because this slice moved specs only.
- Validation completed: `git diff --check`, web TypeScript check, line-limit report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused payment E2E 12 passed, and full Playwright E2E 133 passed.
- Residual risk: moved payment specs remain known legacy over-limit files for later split slices.

## 2026-05-13 - Slice 5C-C payment E2E spec domain move

Status: validated locally and ready for draft PR.

- Moved customer payment link API, payment intent foundation, and payment notification outbox E2E specs under `apps/web/e2e/payments/`.
- Updated payment safety allowlists for the moved spec paths.
- Line-limit inventory remains 90 over-limit files because this slice moved specs only.
- Validation completed: `git diff --check`, web TypeScript check, line-limit report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused payment E2E 21 passed, and full Playwright E2E 133 passed.
- Residual risk: moved payment specs remain known legacy over-limit files for later split slices.

## 2026-05-13 - Slice 4A payment E2E fixture primitives

Status: validated locally and prepared for draft PR.

- Scope: extracted shared payment E2E fixture primitives only.
- Branch: `fix/slice-4a-payment-e2e-fixtures`.
- Validation: `git diff --cached --check`, web TypeScript check, context budget HIGH WARN 0, auto-cleanup report-only, focused payment E2E 13 passed, full Playwright E2E 133 passed.
- Residual risk: existing `invoices-ui` cleanup warning remains intentionally out of scope.
