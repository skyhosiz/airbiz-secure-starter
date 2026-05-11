# Current Project Status

Updated: 2026-05-12

## Current Checkpoint

- Current branch for this work: `chore/payment-e2e-shared-helpers`.
- Current main before this refactor slice: `c8982e2 chore(payments): extract payment review service`.
- Working tree was clean before this test-refactor slice.
- `v1.0.0-demo` is the original Airbiz Service OS v1 Demo Release tag and must not be moved.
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
- Current slice extracts shared payment E2E helpers with no intended product behavior, schema, API, route, DTO, Prisma, or UI change.
- Shared payment E2E helper coverage now includes slip fixture bytes, payment-link creation, public slip upload, and public payment path parsing.
- Fixture graph creation, cleanup graph order, `SetupState`, auth/RBAC/branch-scope assertions, app/API/schema/UI/prisma code remain unchanged in this slice.
- `InvoicesService` remains the branch-scope, transaction, public token lookup, payment-link facade, slip storage cleanup, protected slip lookup, and pending review queue facade.
- `PaymentReviewService` owns payment review writes inside caller-owned transactions: pending-verification payment creation, staff verify/reject transitions, and submitted/reviewed notification event payload/dedupe helpers.
- `PaymentIntentLifecycleService` owns Payment Intent reference generation, active intent create/update, stale active intent expiry, active non-expired intent cancellation on revoke, and customer-safe active intent metadata mapping.
- `PaymentLinkLifecycleService` owns token generation orchestration, token update payload construction, APP_URL public path/URL response mapping, staff metadata response mapping, and revoke metadata response mapping only.
- Public token lookup remains in `InvoicesService` to preserve the existing generic invalid/expired/revoked token behavior.
- Notification events are durable internal audit/outbox metadata only.
- Notification events are not delivery proof and are not payment proof.
- Notification event writes do not replace payment verification.
- Event creation covers public/staff slip submission, staff verify/reject, and staff payment-link create/revoke lifecycle actions.
- `PAYMENT_INTENT_EXPIRED` eventing remains deferred because current expiry hygiene uses lazy update paths that need a separate duplicate-safe event design.
- Safe Payment Intent reference metadata may be shown to staff as operational metadata only.
- Public upload remains `PENDING_VERIFICATION` only.
- Invoice `PAID` still requires staff verification.
- Payment Intent does not prove money arrived and does not auto-mark invoices `PAID`.
- Payment Intent reference is operational metadata only and is not bank/gateway confirmation.
- `EXPIRED` means the expected payment window expired; it is not proof that payment did or did not happen.
- No real LINE sending, external provider call, worker/scheduler, public event API, bank/payment gateway, webhook receiver, PromptPay QR generation, OCR, auto-paid behavior, matching engine, full exception queue, public slip viewing, schema/migration, or storage migration is included in this slice.

## Payment Trust & Auto Reconciliation

- Roadmap document: `docs/payments/payment-trust-reconciliation-roadmap.md`.
- Slip image is evidence only.
- Payment Intent is expected-payment metadata only.
- Payment Intent expiry hygiene treats stale active intents as `EXPIRED` without marking invoices paid.
- Staff and customer UI may show the safe payment reference for operational tracking only.
- Staff pending payment review queue helps staff find `PENDING_VERIFICATION` evidence but does not auto-verify or auto-mark invoices `PAID`.
- Payment notification outbox foundation records internal events for future notification workers only; events do not prove delivery, do not prove payment, and do not change payment state.
- Future trusted source of truth should be a bank/payment-gateway-confirmed transaction.
- Uncertain cases must fail closed into manual review instead of marking an invoice `PAID`.
- Future staged work still includes external confirmation, matching engine, exception queue, audit/dispute trail, and controlled auto-verification for high-confidence confirmed matches only.

## Validation Baseline

- Focused invoice-create validation previously passed with `4 passed, 0 failed, 0 skipped`.
- Clean-tree full E2E previously passed with `94 passed`.
- Customer Payment Portal PR 1 foundation previously passed `e2e/customer-payment-link-api.spec.ts` and `e2e/invoices-api-auth.spec.ts`.
- Customer Payment Portal PR 2 public slip upload previously passed `e2e/customer-payment-link-api.spec.ts` with `9 passed, 0 failed, 0 skipped` and `e2e/invoices-api-auth.spec.ts` with `7 passed, 0 failed, 0 skipped`.
- Customer Payment Portal PR 3 public payment page previously passed:
  - `e2e/customer-payment-page.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
- Customer Payment Portal PR 4 staff payment-link controls previously passed:
  - `e2e/staff-payment-link-controls.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-page.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
- Full customer payment happy-path E2E was merged after passing `e2e/customer-payment-happy-path.spec.ts` with `1 passed, 0 failed, 0 skipped`.
- Slip evidence storage hardening was merged after passing:
  - `e2e/payment-slip-storage-hardening.spec.ts`: `3 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-happy-path.spec.ts`: `1 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
- Payment Trust roadmap docs-only validation previously passed:
  - `git diff --check`: passed.
  - `pnpm.cmd --filter api build`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only with `OK=170, WARN=10, HIGH WARN=1`.
  - `scripts/auto-cleanup.ps1`: passed report-only.
- Payment Intent foundation validation passed:
  - API `/health`: `200`.
  - Web `/login`: `200`.
  - `git diff --check`: passed.
  - `pnpm.cmd --dir prisma run generate`: passed.
  - `pnpm.cmd --filter api build`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `e2e/payment-intent-foundation.spec.ts`: `5 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-happy-path.spec.ts`: `1 passed, 0 failed, 0 skipped`.
  - `e2e/payment-slip-storage-hardening.spec.ts`: `3 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
- Payment notification outbox foundation partial validation passed:
  - `pnpm.cmd --dir prisma run generate`: passed.
  - `pnpm.cmd --dir prisma exec prisma migrate deploy`: applied `20260511160000_add_notification_event_outbox`.
  - `pnpm.cmd --filter api build`: passed.
  - `e2e/payment-notification-outbox.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/pending-payment-review-queue.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-happy-path.spec.ts`: `1 passed, 0 failed, 0 skipped`.
  - `e2e/payment-intent-foundation.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
  - `e2e/staff-payment-link-controls.spec.ts`: `5 passed, 0 failed, 0 skipped`.
  - `git diff --check`: passed after latest status-doc update.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed after latest status-doc update.
  - `scripts/check-context-budget.ps1`: passed warning-only before latest status-doc proof update with `OK=172, WARN=12, HIGH WARN=2`.
  - `scripts/auto-cleanup.ps1`: passed report-only before latest status-doc proof update.
- Payment link lifecycle service extraction validation passed:
  - API `/health`: `200`.
  - Web `/login`: `200`.
  - `git diff --check`: passed.
  - `pnpm.cmd --dir prisma run generate`: passed.
  - `pnpm.cmd --filter api build`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only with `OK=173, WARN=13, HIGH WARN=2` before latest status-doc proof update.
  - `scripts/auto-cleanup.ps1`: passed report-only before latest status-doc proof update.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/staff-payment-link-controls.spec.ts`: `5 passed, 0 failed, 0 skipped`.
  - `e2e/payment-intent-foundation.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/payment-notification-outbox.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-happy-path.spec.ts`: `1 passed, 0 failed, 0 skipped`.
  - `e2e/pending-payment-review-queue.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/payment-slip-storage-hardening.spec.ts`: `3 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
- Payment Intent lifecycle service extraction validation passed:
  - API `/health`: `200`.
  - Web `/login`: `200`.
  - `git diff --check`: passed.
  - `pnpm.cmd --dir prisma run generate`: passed after stopping local repo API/Web runtime processes that held the Prisma engine DLL lock.
  - `pnpm.cmd --filter api build`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only with `OK=174, WARN=13, HIGH WARN=2` before latest status-doc proof update.
  - `scripts/auto-cleanup.ps1`: passed report-only before latest status-doc proof update.
  - `e2e/payment-intent-foundation.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/staff-payment-link-controls.spec.ts`: `5 passed, 0 failed, 0 skipped`.
  - `e2e/payment-notification-outbox.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-happy-path.spec.ts`: `1 passed, 0 failed, 0 skipped`.
  - `e2e/pending-payment-review-queue.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/payment-slip-storage-hardening.spec.ts`: `3 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
- Payment review service extraction partial validation:
  - API `/health`: `200`.
  - Web `/login`: `200`.
  - `git diff --check`: passed.
  - `pnpm.cmd --filter api build`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only with `OK=175, WARN=13, HIGH WARN=2`.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-happy-path.spec.ts`: `1 passed, 0 failed, 0 skipped`.
  - `e2e/payment-notification-outbox.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/payment-slip-storage-hardening.spec.ts`: `3 passed, 0 failed, 0 skipped`.
  - `e2e/pending-payment-review-queue.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/payment-intent-foundation.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/staff-payment-link-controls.spec.ts`: `5 passed, 0 failed, 0 skipped`.
  - `pnpm.cmd --dir prisma run generate`: user reported passed after local rerun; Codex rerun still hit a Windows Prisma engine DLL lock while local runtime was active.
- Payment E2E shared helper extraction validation passed:
  - API `/health`: `200`.
  - Web `/`: `200`.
  - `git diff --check`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only with `OK=177, WARN=12, HIGH WARN=2`.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - focused E2E total: `41 passed, 0 failed, 0 skipped`.
  - `e2e/payment-slip-storage-hardening.spec.ts`: `3 passed, 0 failed, 0 skipped`.
  - `e2e/payment-notification-outbox.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/pending-payment-review-queue.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-happy-path.spec.ts`: `1 passed, 0 failed, 0 skipped`.
  - `e2e/payment-intent-foundation.spec.ts`: `6 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
  - `e2e/staff-payment-link-controls.spec.ts`: `5 passed, 0 failed, 0 skipped`.

## Active Risks

- Payment automation, OCR, bank API/payment gateway claims, PromptPay QR generation, public slip viewing, and auto-paid behavior remain deferred.
- Payment E2E shared helper extraction needs final commit.
- Actual staging/business-use deployment remains blocked until notification strategy, monitoring/alerting plan, persistent slip storage, hosting target, domains, CORS/cookie strategy, TLS, secrets handling, backup/restore alert path, account separation, and access restriction are decided.
- Endpoint-specific public rate limiting, real LINE sending, notification worker/scheduler, production object storage, and Payment Trust implementation remain future work.
- Generated E2E artifacts should remain unstaged and cleaned after local runs.
- Actual screenshot image files are not included yet; `docs/screenshots-checklist.md` is a manual capture checklist.
- E2E line-count cleanup remains explicitly deferred to a separate discovery/PR.
- `docs/status/work-log.md` is above the context-budget warning threshold; archive/split cleanup is deferred to a separate explicit cleanup PR.

## Archive Pointers

- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.

## Safest Next Step

- Commit `chore(test): extract shared payment e2e helpers`.
