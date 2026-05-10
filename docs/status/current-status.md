# Current Project Status

Updated: 2026-05-11

## Current Checkpoint
- Current branch for this work: `feat/customer-public-payment-page`.
- Current HEAD before this Customer Payment Portal PR 3 slice: `d6798b8 feat(customer-payments): add public slip upload by token`.
- Working tree was clean before this Customer Payment Portal PR 3 update.
- `v1.0.0-demo` is the final Airbiz Service OS v1 Demo Release tag and must not be moved.
- Current slice adds the public customer payment page at `/pay/[token]`.
- The page uses the existing public APIs: `GET /public/invoices/:token` and `POST /public/invoices/:token/payment-slips/upload`.
- The public page is customer-facing and does not use staff navigation, staff endpoints, public slip viewing, staff verification controls, OCR, LINE sending, bank/payment gateway integration, PromptPay QR generation, auto-paid behavior, production object storage migration, notification queue work, or schema changes.
- Public upload remains evidence only: it creates `PENDING_VERIFICATION`, and staff verification remains required before an invoice becomes `PAID`.

## Validation Baseline
- Focused invoice-create validation previously passed with `4 passed, 0 failed, 0 skipped`.
- Clean-tree full E2E previously passed with `94 passed`.
- Customer Payment Portal PR 1 foundation previously passed `e2e/customer-payment-link-api.spec.ts` and `e2e/invoices-api-auth.spec.ts`.
- Customer Payment Portal PR 2 public slip upload previously passed `e2e/customer-payment-link-api.spec.ts` with `9 passed, 0 failed, 0 skipped` and `e2e/invoices-api-auth.spec.ts` with `7 passed, 0 failed, 0 skipped`.
- Current PR 3 validation so far:
  - `git diff --check`: passed.
  - `pnpm.cmd --dir prisma run generate`: passed after the local Prisma engine DLL lock was released.
  - `pnpm.cmd --filter api build`: passed.
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed.
  - `scripts/check-context-budget.ps1`: passed warning-only with `OK=166, WARN=10, HIGH WARN=1`.
  - `scripts/auto-cleanup.ps1`: passed report-only.
  - `e2e/customer-payment-page.spec.ts`: passed with `4 passed, 0 failed, 0 skipped`.
  - `e2e/customer-payment-link-api.spec.ts`: passed with `9 passed, 0 failed, 0 skipped`.
  - `e2e/invoices-api-auth.spec.ts`: passed with `7 passed, 0 failed, 0 skipped`.
- No Prisma schema or migration files changed in this PR 3 slice.

## Active Risks
- If full E2E is rerun, keep API/Web/Playwright hosts consistent and keep test runtime env separate from production.
- Use `scripts/full-e2e-local.ps1 -DryRun` before local full E2E; run the suite only with explicit `-Run`.
- Actual staging/business-use deployment remains blocked until customer payment portal scope, notification strategy, monitoring/alerting plan, persistent slip storage, hosting target, domains, CORS/cookie strategy, TLS, secrets handling, backup/restore alert path, account separation, and access restriction are decided.
- Staff payment-link UI, endpoint-specific public rate limiting, real LINE sending, notification sending, payment automation, OCR, bank API claims, PromptPay QR generation, public slip viewing, and production object storage remain deferred.
- Generated E2E artifacts should remain unstaged and cleaned after local runs.
- Actual screenshot image files are not included yet; `docs/screenshots-checklist.md` is a manual capture checklist.
- E2E line-count cleanup remains explicitly deferred to a separate discovery/PR.

## Archive Pointers
- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.

## Safest Next Step
- Commit Customer Payment Portal PR 3 after final staged-file and whitespace checks.
