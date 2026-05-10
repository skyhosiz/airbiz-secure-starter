# Current Project Status

Updated: 2026-05-10

## Current Checkpoint
- Current branch for this work: `test/e2e-reminders-fixture-primitives`.
- Latest main baseline before this slice: `533565f feat(reminders): add job appointment dry-run preview`.
- This slice is a narrow E2E maintainability refactor for `apps/web/e2e/reminders-api-auth.spec.ts` only.
- Added a small generic self-contained fixture primitive helper for Prisma client creation, password hashing, unique suffix generation, and credential building.
- Reminder dry-run assertions, auth/RBAC assertions, branch-scope assertions, safety-gate intent, and fixture setup/cleanup flow remain visible in the reminder spec.
- No app/API behavior, Prisma schema, migration, reminder endpoint behavior, LINE sending, token usage, queue persistence, or payment behavior changed.
- Reset, MFA, invoice, jobs, and report specs were not touched.

## Validation Baseline
- `git diff --check` passed.
- `pnpm.cmd --filter api build` passed.
- `pnpm.cmd --filter web exec tsc --noEmit` passed.
- `scripts/run-validation.ps1 -PlaywrightSpec e2e/reminders-api-auth.spec.ts` passed.
- Focused Playwright proof: `4 passed, 0 failed, 0 skipped`.
- `scripts/check-context-budget.ps1` passed as warning-only; latest summary: `OK=160, WARN=7, HIGH WARN=1`.
- `scripts/auto-cleanup.ps1` passed and remained report-only.

## Active Risks
- E2E line-count cleanup remains explicitly deferred to a separate discovery/PR.
- This PR must not hide security/RBAC/branch-scope assertions inside helpers.
- This PR must not extract cleanup logic or broaden fixture abstractions.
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
- Commit the reminder fixture primitive refactor locally.
- Do not push until explicitly requested.
