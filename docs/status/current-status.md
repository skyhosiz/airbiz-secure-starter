# Current Project Status

Updated: 2026-05-10

## Current Checkpoint
- Current branch for this work: `feat/invoice-reminder-dry-run`.
- Latest main baseline before this slice: `ffbf8ad feat(invoices): add payment slip upload`.
- This slice adds a protected branch-scoped invoice reminder dry-run preview endpoint.
- Added `GET /reminders/dry-run?type=invoice` for `OWNER` and `ADMIN`.
- The dry-run returns unpaid invoice candidates for the session branch only and generates Thai message previews without sending LINE messages.
- Recipient LINE ID and phone are masked; no LINE token, queue persistence, job reminders, payment automation, or customer LINE linking flow was added.
- No Prisma schema, migration, LINE send, LINE token usage, queue table, OCR, bank API, payment gateway, public portal, receipt, or tax invoice logic changed.

## Validation Baseline
- `git diff --check` passed.
- `pnpm.cmd --filter api build` passed.
- `pnpm.cmd --filter web exec tsc --noEmit` passed.
- `scripts/run-validation.ps1 -PlaywrightSpec e2e/reminders-api-auth.spec.ts` passed.
- Focused Playwright proof: `3 passed, 0 failed, 0 skipped`.
- `scripts/check-context-budget.ps1` passed as warning-only; latest summary: `OK=159, WARN=7, HIGH WARN=1`.
- `scripts/auto-cleanup.ps1` passed and remained report-only.

## Active Risks
- This is dry-run preview only; no reminder queue, retry worker, scheduler, or real LINE sending exists yet.
- Future real LINE sending needs a separate token/config, rate-limit, retry, privacy, and audit design.
- Customer LINE linking remains deferred.
- `apps/web/e2e/invoices-ui.spec.ts` is now WARN by line count and may need future helper extraction discovery.
- `apps/web/e2e/invoices-api-auth.spec.ts` is WARN by line count and may need future helper extraction discovery.
- `reset-required-auth.spec.ts` remains HIGH WARN by line count and needs separate discovery before any refactor.
- OCR, automatic verification, direct bank/payment gateway integration, public customer portal, receipt, and tax invoice flows remain deferred.

## Archive Pointers
- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.

## Safest Next Step
- Run remaining warning-only cleanup/context checks, then commit the invoice reminder dry-run slice locally.
- Do not push until explicitly requested.
