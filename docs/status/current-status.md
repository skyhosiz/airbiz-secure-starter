# Current Project Status

Updated: 2026-05-14

## Current Checkpoint

- Baseline before this docs slice: clean `main` at `e872603 Add pilot deployment gate`.
- Current scope: Pilot Gate B backup/restore and data separation decision only.
- No product/API/UI/auth/payment behavior change is included.
- `scripts/check-line-limit.ps1 -Enforce` remains disabled.
- `v1.0.0-demo` is the original Airbiz Service OS v1 Demo Release tag and must not be moved.

## Product Baseline

- Airbiz is an MVP/internal tool and controlled pilot candidate, not production-ready SaaS.
- E2E specs are organized by domain folders under `apps/web/e2e/`.
- Root-level `apps/web/e2e/*.spec.ts` count is 0.
- Customer Payment Portal foundation is merged:
  - staff generate/copy/revoke payment links
  - public `/pay/[token]`
  - public slip upload by token
  - staff protected slip viewing
  - staff verification/rejection
  - full customer payment happy-path E2E coverage
- Slip evidence storage hardening, Payment Intent foundation, pending payment review queue, and payment notification outbox metadata are merged.
- Reminder behavior remains dry-run only.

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
- No real LINE sending, external provider call, worker/scheduler, public event API, bank/payment gateway, webhook receiver, PromptPay QR generation, OCR, auto-paid behavior, matching engine, full exception queue, schema/migration, or storage migration is included in the current milestone.

## Latest Proof

- Latest full runtime proof remains the user-shell E2E proof from the E2E organization checkpoint:
  - Full Playwright suite proof from user shell: 133 passed in 59.1s.
- Latest docs-only validation from the pilot readiness audit:
  - `git diff --check`: passed.
  - `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json`: passed.
  - `scripts/check-line-limit.ps1`: passed report-only; over-limit count is 69.
  - `scripts/check-context-budget.ps1`: passed warning-only with HIGH WARN 0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
- Latest merged checkpoint:
  - PR #77 merged.
  - HEAD on synced main after merge: `e872603 Add pilot deployment gate`.
  - Pilot Gate A documented the controlled pilot deployment topology and access restriction decision.
  - No product/API/UI/auth/RBAC/payment behavior changed.

## Active Risks

- Real business-use deployment remains blocked until pilot gates are closed.
- Required pilot gates include database backup/restore drill, persistent/backup-safe slip storage decision, secrets/env safety, account separation, access restriction, monitoring/incident path, and one-page operating guide.
- Payment automation, OCR, bank API/payment gateway claims, PromptPay QR generation, receipt/tax invoice platform, public SaaS registration, and auto-paid behavior remain deferred.
- Endpoint-specific public rate limiting, real LINE sending, notification worker/scheduler, production object storage, and Payment Trust implementation remain future work.
- Actual screenshot image files are not included yet; `docs/screenshots-checklist.md` is a manual capture checklist.
- Remaining line-limit debt is tracked in `docs/agent/line-limit-debt-register.md`.
- Existing `invoices-ui` cleanup warning remains intentionally out of scope.

## Safest Next Step

- Finalize Pilot Gate B as a docs-only backup/restore and data separation decision.
- After that, choose one controlled pilot gate at a time; do not start random feature expansion.
- Do not enable public SaaS registration, real LINE sending, OCR, gateway, bank API, auto-reconcile, or auto-paid behavior without explicit approval and a separate design gate.

## Archive Pointers

- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.
