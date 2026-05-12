# Current Project Status

Updated: 2026-05-12

## Current Checkpoint

- Current branch for this work: `product/payment-review-ops-triage`.
- Base state before this product slice: clean working tree at `c72b19b chore(test): reuse invoices api auth e2e primitives`.
- Working tree was clean before this focused staff payment review queue operational flag slice.
- `v1.0.0-demo` is the original Airbiz Service OS v1 Demo Release tag and must not be moved.
- Current scope is Payment Trust / Operations hardening:
  - surface display-only staff triage flags in the pending payment review queue
  - derive flags from existing queue data only
  - keep verify/reject behavior unchanged
  - keep invoice/payment/PaymentIntent state transitions unchanged
  - keep manual-review-first behavior unchanged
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
- `apps/web/e2e/reminders-api-auth.spec.ts` was reduced from context-budget 738 to 734 lines and remains above the warning threshold, but not above the high-warning threshold.
- `apps/web/e2e/jobs-api-auth.spec.ts` was reduced from context-budget 784 to 673 lines and remains above the warning threshold, but not above the high-warning threshold.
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

- Commit the focused staff payment review operational flags slice, then push the dedicated branch and open a PR.
