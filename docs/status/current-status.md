# Current Project Status

Updated: 2026-05-11

## Current Checkpoint
- Current branch for this work: `feat/customer-staff-payment-link-controls`.
- Current HEAD before this Customer Payment Portal PR 4 slice: `0852668 feat(customer-payments): add public payment page`.
- Working tree was clean before this Customer Payment Portal PR 4 update.
- `v1.0.0-demo` is the final Airbiz Service OS v1 Demo Release tag and must not be moved.
- Current slice adds staff-only payment-link controls on the invoice detail page.
- Staff can generate/regenerate, copy, and revoke customer payment links from invoice detail using existing staff APIs only.
- Plaintext payment links are shown only immediately after generate/regenerate and are not reconstructed from metadata after reload.
- Public customer flow remains verification-only: public slip upload creates `PENDING_VERIFICATION`, and staff verification remains required before an invoice becomes `PAID`.
- No public slip viewing, LINE sending, OCR, bank/payment gateway integration, PromptPay QR generation, auto-paid behavior, production object storage migration, notification queue work, Prisma schema, or migration changes are included in this PR 4 slice.

## Future Epic: Payment Trust & Auto Reconciliation
- Future payment automation remains deferred and is not implemented in this PR.
- Slip image is evidence only.
- A future trusted source of truth should be a bank/payment-gateway-confirmed transaction.
- Uncertain cases should fail closed into manual review instead of marking an invoice `PAID`.
- Future planning topics include payment intent, webhook confirmation, duplicate/fake slip handling, wrong amount/account handling, dispute/audit trail, and exception queue.

## Validation Baseline
- Focused invoice-create validation previously passed with `4 passed, 0 failed, 0 skipped`.
- Clean-tree full E2E previously passed with `94 passed`.
- Customer Payment Portal PR 1 foundation previously passed `e2e/customer-payment-link-api.spec.ts` and `e2e/invoices-api-auth.spec.ts`.
- Customer Payment Portal PR 2 public slip upload previously passed `e2e/customer-payment-link-api.spec.ts` with `9 passed, 0 failed, 0 skipped` and `e2e/invoices-api-auth.spec.ts` with `7 passed, 0 failed, 0 skipped`.
- Customer Payment Portal PR 3 public payment page previously passed:
  - `e2e/customer-payment-page.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
- Current PR 4 validation:
  - `git diff --check`: passed.
  - `pnpm.cmd --dir prisma run generate`: passed after stopping the local Web/API runtime that held the Prisma engine DLL lock.
  - `pnpm.cmd --filter api build`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only with `OK=168, WARN=10, HIGH WARN=1`.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `e2e/staff-payment-link-controls.spec.ts`: passed with `4 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: passed with `9 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-page.spec.ts`: passed with `4 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: passed with `7 passed, 0 failed, 0 skipped`.

## Active Risks
- If focused E2E is rerun, keep API/Web/Playwright hosts consistent and keep test runtime env separate from production.
- Use `scripts/full-e2e-local.ps1 -DryRun` before local full E2E; run the suite only with explicit `-Run`.
- Actual staging/business-use deployment remains blocked until customer payment portal scope, notification strategy, monitoring/alerting plan, persistent slip storage, hosting target, domains, CORS/cookie strategy, TLS, secrets handling, backup/restore alert path, account separation, and access restriction are decided.
- Endpoint-specific public rate limiting, real LINE sending, notification sending, payment automation, OCR, bank API claims, PromptPay QR generation, public slip viewing, and production object storage remain deferred.
- Generated E2E artifacts should remain unstaged and cleaned after local runs.
- Actual screenshot image files are not included yet; `docs/screenshots-checklist.md` is a manual capture checklist.
- E2E line-count cleanup remains explicitly deferred to a separate discovery/PR.

## Archive Pointers
- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.

## Safest Next Step
- Review Customer Payment Portal PR 4 diff and wait for commit approval.
