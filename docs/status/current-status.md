# Current Project Status

Updated: 2026-05-14

## Current Checkpoint

- Current branch for this work: `refactor/e2e-domain-organization-checkpoint`.
- Base state before this checkpoint: clean `main` at `9fa4f9a Reduce invoices API auth E2E spec size`.
- Current scope is E2E organization and maintainability only:
  - move remaining root-level E2E specs into domain folders under `apps/web/e2e/`
  - add `apps/web/e2e/README.md` navigation for the domain layout
  - add `docs/agent/line-limit-debt-register.md` with the remaining 70 over-limit files
  - persist permanent file-size/readability defaults in `docs/agent/context-budget-rules.md`
  - keep test bodies, assertions, product/API/UI/auth/payment behavior, and E2E semantics unchanged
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

- E2E organization checkpoint validation:
  - `git diff --check`: passed.
  - `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json`: passed.
  - `scripts/check-line-limit.ps1`: passed report-only; over-limit count is 70.
  - `scripts/check-context-budget.ps1`: passed warning-only with HIGH WARN 0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `pnpm.cmd --dir apps/web exec playwright test --list`: listed 133 tests in 41 files after the path moves.
  - Agent full E2E runtime is not counted because this shell lacks local database/auth environment.
  - No full runtime E2E proof is claimed for this checkpoint yet.
- Slice 5C-D-Q invoices API auth spec reduction validation:
  - `git diff --check`: passed.
  - `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json`: passed.
  - `scripts/check-line-limit.ps1`: passed report-only; over-limit count is 71.
  - `scripts/check-context-budget.ps1`: passed warning-only with HIGH WARN 0.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - Agent focused E2E skipped because `DATABASE_URL` was missing and is not counted as a pass.
  - Focused invoices API auth E2E proof from user shell: 7 passed in 1.3s.
  - Full Playwright suite proof from user shell: 133 passed in 1.0m.
  - No behavior change; `scripts/check-line-limit.ps1 -Enforce` remains disabled.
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
