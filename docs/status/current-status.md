# Current Project Status

Updated: 2026-05-11

## Current Checkpoint
- Current branch for this work: `feat/payments-slip-evidence-storage-hardening`.
- Current HEAD before this storage-hardening slice: `83f0fbc test(customer-payments): add full payment happy path e2e`.
- Working tree was clean before this implementation slice.
- `v1.0.0-demo` is the final Airbiz Service OS v1 Demo Release tag and must not be moved.
- Customer Payment Portal foundation now includes staff payment-link controls, public `/pay/[token]`, public slip upload by token, staff verification/rejection, and full customer payment happy-path E2E coverage.
- Current slice hardens payment slip evidence storage without changing the payment flow.
- New upload hardening includes server-side byte-signature validation, exclusive local file creation, more opaque object keys for new slip uploads, and `X-Content-Type-Options: nosniff` on the protected staff slip file route.
- Public upload remains `PENDING_VERIFICATION` only.
- Invoice `PAID` still requires staff verification.
- No public slip viewing, OCR, bank/payment gateway integration, PromptPay QR generation, auto-paid behavior, production object storage migration, notification queue work, Prisma schema, or migration is included in this slice.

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
- Customer Payment Portal PR 4 staff payment-link controls previously passed:
  - `e2e/staff-payment-link-controls.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: `9 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-page.spec.ts`: `4 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: `7 passed, 0 failed, 0 skipped`.
- Full customer payment happy-path E2E was merged after passing `e2e/customer-payment-happy-path.spec.ts` with `1 passed, 0 failed, 0 skipped`.
- Current storage-hardening focused validation has passed:
  - `git diff --check`: passed.
  - `pnpm.cmd --filter api build`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `e2e/payment-slip-storage-hardening.spec.ts`: `3 passed, 0 failed, 0 skipped`.

## Active Risks
- Final validation for this storage-hardening slice still needs the full requested regression set before commit.
- If focused E2E is rerun, keep API/Web/Playwright hosts consistent and keep test runtime env separate from production.
- Use `scripts/full-e2e-local.ps1 -DryRun` before local full E2E; run the suite only with explicit `-Run`.
- Actual staging/business-use deployment remains blocked until notification strategy, monitoring/alerting plan, persistent slip storage, hosting target, domains, CORS/cookie strategy, TLS, secrets handling, backup/restore alert path, account separation, and access restriction are decided.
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
- Run the requested storage-hardening regression set, review the diff, and wait for commit approval.
