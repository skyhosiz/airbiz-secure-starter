# Current Project Status

Updated: 2026-05-10

## Current Checkpoint
- Current branch for this work: `feat/invoice-staff-ui`.
- Latest main baseline before this slice: `1ccba5b feat(invoices): add payment verification API foundation`.
- This slice adds staff-facing invoice list/detail UI and manual payment review actions.
- Added staff UI for slip metadata submission, payment verification, and payment rejection.
- No API, Prisma schema, migration, invoice creation UI, real upload, PromptPay QR, bank API, OCR, public portal, receipt, or tax invoice logic changed.

## Validation Baseline
- `git diff --check` passed.
- `pnpm.cmd --filter api build` passed.
- `pnpm.cmd --filter web exec tsc --noEmit` passed.
- `scripts/run-validation.ps1 -PlaywrightSpec e2e/invoices-ui.spec.ts` passed.
- Focused Playwright proof: `5 passed, 0 failed, 0 skipped`.
- `scripts/check-context-budget.ps1` passed as warning-only; latest summary: `OK=153, WARN=5, HIGH WARN=1`.
- `scripts/auto-cleanup.ps1` passed and remained report-only.

## Active Risks
- `apps/web/e2e/invoices-api-auth.spec.ts` is WARN by line count and may need future helper extraction discovery.
- `reset-required-auth.spec.ts` remains HIGH WARN by line count and needs separate discovery before any refactor.
- Staff invoice UI intentionally uses slip object key/metadata only until real upload/storage is designed separately.

## Archive Pointers
- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.

## Safest Next Step
- Commit the staff invoice UI locally.
- Do not push until explicitly requested.
