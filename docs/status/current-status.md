# Current Project Status

Updated: 2026-05-15

## Current Baseline

- Branch baseline: `main`.
- Baseline before this docs slice: clean `main` at `e04e7ee Add pilot operator guide`.
- Current scope: Pilot Gate G staging smoke checklist, docs-only.
- Product feature work has not resumed after the pilot-readiness docs gates.
- Design.md/public launch work has not started.
- `scripts/check-line-limit.ps1 -Enforce` remains disabled.
- `v1.0.0-demo` is the original Airbiz Service OS v1 Demo Release tag and must not be moved.

## Completed Checkpoints

- E2E critical cleanup is complete.
- E2E specs are organized by domain folders under `apps/web/e2e/`.
- Root-level `apps/web/e2e/*.spec.ts` count is 0.
- Pilot readiness gate audit is merged.
- Pilot Gate A deployment/access decision is merged.
- Pilot Gate B backup/restore and data separation decision is merged.
- Pilot Gate C secrets/env deployment checklist is merged.
- Pilot Gate D persistent upload storage decision is merged.
- Current status sync after Gate D is merged.
- Pilot Gate E monitoring and incident path decision is merged.
- Pilot Gate F one-page pilot operator guide is merged.

## Product Baseline

- Airbiz is an MVP/internal tool and controlled pilot candidate, not production-ready SaaS.
- Customer, job, technician, invoice, payment-link, slip upload, and manual payment review foundations exist.
- Public `/pay/[token]` foundation exists with customer-safe invoice data and public slip upload by token.
- Staff protected slip viewing, payment verification, and payment rejection paths exist.
- Reminder behavior remains dry-run only.

## Payment Trust Rules

- Slip image is evidence only.
- Payment Intent is expected-payment metadata only.
- Notification events are internal audit/outbox metadata only.
- Notification events are not delivery proof and are not payment proof.
- Public upload remains `PENDING_VERIFICATION` only.
- Invoice `PAID` still requires explicit staff verification.
- Payment Intent does not prove money arrived and does not auto-mark invoices `PAID`.
- Uncertain cases must fail closed into manual review instead of marking an invoice `PAID`.
- No real LINE sending, worker/scheduler, bank/payment gateway, OCR, auto-paid behavior, schema/migration, or storage migration is included.

## Latest Known Proof

- No new E2E run is claimed for this Gate G docs slice.
- Latest known full runtime proof remains the earlier user-shell Playwright proof: 133 passed.
- Latest known line-limit report remains report-only with `over-limit=69`.
- Latest known context budget result: `HIGH WARN=0`, `WARN=1`.
- Remaining line-limit debt is tracked in `docs/agent/line-limit-debt-register.md`.

## Active Risks

- Real business-use deployment remains blocked until pilot gates are closed.
- Staging smoke checklist is being documented as Pilot Gate G.
- Account separation and real-data operating rules still need pilot approval.
- Endpoint-specific public rate limiting, real LINE sending, notification worker/scheduler, production object storage, and Payment Trust implementation remain future work.
- Payment automation, OCR, bank API/payment gateway claims, PromptPay QR generation, receipt/tax invoice platform, public SaaS registration, and auto-paid behavior remain deferred.
- Existing `invoices-ui` cleanup warning remains intentionally out of scope.

## Safest Next Step

- Finalize Pilot Gate G as a docs-only staging smoke checklist.
- After Gate G, the likely next work is Payment Trust / Operations hardening or a controlled pilot rehearsal.
- Keep Design.md/public launch work deferred until pilot readiness gates are closed and controlled pilot feedback exists.
- Do not start product feature work, public SaaS registration, real LINE sending, OCR, gateway, bank API, auto-reconcile, or auto-paid behavior without explicit approval and a separate design gate.

## Archive Pointers

- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.
