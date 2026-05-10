# Current Project Status

Updated: 2026-05-10

## Current Checkpoint
- Current branch for this work: `feat/job-reminder-dry-run`.
- Latest main baseline before this slice: `1ced88f feat(reminders): add invoice reminder dry-run preview`.
- This slice extends the protected reminder dry-run endpoint to support job appointment previews.
- Existing `GET /reminders/dry-run?type=invoice` behavior remains in place.
- Added `GET /reminders/dry-run?type=job` behavior for `OWNER` and `ADMIN`.
- The job dry-run returns upcoming `SCHEDULED` job candidates for the session branch only and excludes completed, cancelled, in-progress, en-route, past, and cross-branch jobs.
- Recipient LINE ID and phone are masked; no LINE token, queue persistence, scheduler, retry worker, real LINE sending, payment automation, or customer LINE linking flow was added.
- No Prisma schema, migration, LINE webhook behavior, OCR, bank API, payment gateway, public portal, receipt, or tax invoice logic changed.

## Validation Baseline
- `git diff --check` passed.
- `pnpm.cmd --filter api build` passed.
- `pnpm.cmd --filter web exec tsc --noEmit` passed.
- `scripts/run-validation.ps1 -PlaywrightSpec e2e/reminders-api-auth.spec.ts` passed.
- Focused Playwright proof: `4 passed, 0 failed, 0 skipped`.
- `scripts/check-context-budget.ps1` passed as warning-only; latest summary: `OK=159, WARN=7, HIGH WARN=1`.
- `scripts/auto-cleanup.ps1` passed and remained report-only.

## Active Risks
- Reminder support remains dry-run preview only; no reminder queue, retry worker, scheduler, or real LINE sending exists yet.
- Future real LINE sending needs a separate token/config, rate-limit, retry, privacy, and audit design.
- Customer LINE linking remains deferred.
- Job reminder scope is appointment preview only and does not schedule or send any message.
- E2E line-count cleanup is explicitly deferred to a separate discovery/PR.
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
- Commit the job reminder dry-run slice locally.
- Do not push until explicitly requested.
