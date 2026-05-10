# Current Project Status

Updated: 2026-05-10

## Current Checkpoint
- Current branch for this work: `feat/thai-payment-instructions`.
- Latest main baseline before this slice: `6252d28 feat(invoices): add create invoice action from job detail`.
- This slice adds a Thai manual payment instruction card on `/invoices/[id]`.
- The card shows invoice total, invoice number as payment reference, Thai bank app/manual transfer wording, and manual staff verification wording.
- Paid invoices show a paid-state message instead of encouraging another payment.
- No API, Prisma schema, migration, PromptPay QR, real payment destination details, real upload, bank API, OCR, public portal, receipt, or tax invoice logic changed.

## Validation Baseline
- `git diff --check` passed.
- `pnpm.cmd --filter api build` passed.
- `pnpm.cmd --filter web exec tsc --noEmit` passed.
- `scripts/run-validation.ps1 -PlaywrightSpec e2e/invoices-ui.spec.ts` passed.
- Focused Playwright proof: `5 passed, 0 failed, 0 skipped`.
- `scripts/check-context-budget.ps1` passed as warning-only; latest summary: `OK=157, WARN=5, HIGH WARN=1`.
- `scripts/auto-cleanup.ps1` passed and remained report-only.

## Active Risks
- `apps/web/e2e/invoices-api-auth.spec.ts` is WARN by line count and may need future helper extraction discovery.
- `reset-required-auth.spec.ts` remains HIGH WARN by line count and needs separate discovery before any refactor.
- Real payment destination configuration, PromptPay QR, and real slip upload/storage remain deferred.

## Archive Pointers
- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- Older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.

## Safest Next Step
- Commit the Thai payment instructions locally.
- Do not push until explicitly requested.
