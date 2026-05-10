# Current Project Status

Updated: 2026-05-10

## Current Checkpoint
- Current branch for this work: `feat/invoice-create-from-job-ui`.
- Latest main baseline before this slice: `3f01057 feat(invoices): add staff payment review UI`.
- This slice adds owner/admin invoice creation from `/jobs/[id]`.
- Dispatchers can still view job detail but do not see the create invoice action.
- If an invoice already exists for a job, job detail shows a `View invoice` link instead of the create form.
- No API, Prisma schema, migration, `/invoices/new` job picker, accountant job-detail access, PromptPay QR, real upload, bank API, OCR, public portal, receipt, or tax invoice logic changed.

## Validation Baseline
- `git diff --check` passed.
- `pnpm.cmd --filter api build` passed.
- `pnpm.cmd --filter web exec tsc --noEmit` passed.
- `scripts/run-validation.ps1 -PlaywrightSpec e2e/invoice-create-ui.spec.ts` passed.
- Focused Playwright proof: `4 passed, 0 failed, 0 skipped`.
- `scripts/check-context-budget.ps1` passed as warning-only; latest summary: `OK=156, WARN=5, HIGH WARN=1`.
- `scripts/auto-cleanup.ps1` passed and remained report-only.

## Active Risks
- `apps/web/e2e/invoices-api-auth.spec.ts` is WARN by line count and may need future helper extraction discovery.
- `reset-required-auth.spec.ts` remains HIGH WARN by line count and needs separate discovery before any refactor.
- Accountant job-detail invoice creation remains deferred because accountant access to job detail was not changed.

## Archive Pointers
- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.

## Safest Next Step
- Commit the invoice creation UI locally.
- Do not push until explicitly requested.
