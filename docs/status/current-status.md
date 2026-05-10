# Current Project Status

Updated: 2026-05-10

## Current Checkpoint
- Current branch for this work: `feat/payment-slip-upload`.
- Latest main baseline before this slice: `5a336b7 feat(invoices): add Thai payment instructions`.
- This slice replaces staff-entered slip object-key metadata in the invoice detail UI with real payment slip image upload.
- Added branch-scoped upload/read API support for staff payment slip files while reusing `Payment.slipObjectKey`.
- Uploaded slips are stored under generated local object keys in `UPLOAD_LOCAL_DIR`; raw file content and base64 data are not stored in the database.
- Invoice payment history now shows a protected `View slip` link instead of exposing a raw storage path.
- No Prisma schema, migration, OCR, automatic verification, bank API, payment gateway, public portal, receipt, or tax invoice logic changed.

## Validation Baseline
- `git diff --check` passed.
- `pnpm.cmd --filter api build` passed.
- `pnpm.cmd --filter web exec tsc --noEmit` passed.
- `scripts/run-validation.ps1 -PlaywrightSpec e2e/invoices-ui.spec.ts` passed.
- Focused Playwright proof: `7 passed, 0 failed, 0 skipped`.
- `scripts/check-context-budget.ps1` passed as warning-only; latest summary: `OK=157, WARN=6, HIGH WARN=1`.
- `scripts/auto-cleanup.ps1` passed and remained report-only.

## Active Risks
- Payment slip storage is still local/dev filesystem storage and not a production signed URL/object-storage design.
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
- Commit the payment slip upload slice locally.
- Do not push until explicitly requested.
