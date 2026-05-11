# Current Project Status

Updated: 2026-05-11

## Current Checkpoint

- Current branch for this work: `docs/payment-trust-reconciliation-roadmap`.
- Current main before this docs-only slice: `8a864cc feat(payments): harden slip evidence storage foundation`.
- Working tree was clean before this docs-only slice.
- `v1.0.0-demo` is the original Airbiz Service OS v1 Demo Release tag and must not be moved.
- Customer Payment Portal foundation is merged:
  - staff generate/copy/revoke payment links
  - public `/pay/[token]`
  - public slip upload by token
  - staff protected slip viewing
  - staff verification/rejection
  - full customer payment happy-path E2E coverage
- Slip evidence storage hardening is merged:
  - server-side byte-signature validation
  - exclusive local file creation
  - more opaque new object keys
  - `X-Content-Type-Options: nosniff` on protected staff slip view
- Public upload remains `PENDING_VERIFICATION` only.
- Invoice `PAID` still requires staff verification.
- Current slice is docs-only architecture/product-risk planning for Payment Trust & Auto Reconciliation.
- No implementation, Prisma schema, migration, API, UI, OCR, bank/payment gateway, PromptPay QR, auto-paid behavior, public slip viewing, LINE sending, notification queue, or storage migration is included in this slice.

## Payment Trust & Auto Reconciliation

- Roadmap document: `docs/payments/payment-trust-reconciliation-roadmap.md`.
- Slip image is evidence only.
- Slip image is not proof that money arrived.
- Future trusted source of truth should be a bank/payment-gateway-confirmed transaction.
- Uncertain cases must fail closed into manual review instead of marking an invoice `PAID`.
- Future planning topics include payment intent, external confirmation, matching engine, exception queue, audit/dispute trail, and controlled auto-verification for high-confidence confirmed matches only.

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
- Current docs-only Payment Trust roadmap validation has passed:
  - `git diff --check`: passed.
  - `pnpm.cmd --filter api build`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only with `OK=170, WARN=10, HIGH WARN=1`.
  - `scripts/auto-cleanup.ps1`: passed report-only.

## Active Risks

- Payment automation, OCR, bank API/payment gateway claims, PromptPay QR generation, public slip viewing, and auto-paid behavior remain deferred.
- Actual staging/business-use deployment remains blocked until notification strategy, monitoring/alerting plan, persistent slip storage, hosting target, domains, CORS/cookie strategy, TLS, secrets handling, backup/restore alert path, account separation, and access restriction are decided.
- Endpoint-specific public rate limiting, real LINE sending, notification sending, production object storage, and Payment Trust implementation remain future work.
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

- Review the docs-only Payment Trust roadmap diff and wait for commit approval.
