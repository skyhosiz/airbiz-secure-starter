# Current Project Status

Updated: 2026-05-10

## Current Checkpoint
- Current branch for this work: `main`.
- Latest main baseline before this slice: `476f548 test(e2e): extract reminder fixture primitives`.
- This slice is a docs-only refresh that rewrites the root README from starter-template language into a product-oriented Airbiz Service OS overview.
- Added demo, screenshot checklist, and security/validation notes docs for the current MVP/internal product core.
- The documented product scope reflects the current customer/job/invoice/manual payment/slip/reminder dry-run flow.
- No app/API behavior, Prisma schema, migrations, tests, fixtures, package files, dependencies, or config changed.

## Validation Baseline
- `git diff --check` passed.
- `scripts/check-context-budget.ps1` passed as warning-only; latest summary: `OK=160, WARN=7, HIGH WARN=1`.
- `scripts/auto-cleanup.ps1` passed and remained report-only.
- `git status --short` showed only docs changes.

## Active Risks
- README/docs must remain precise and avoid claiming production SaaS readiness.
- README/docs must not claim unimplemented features such as real outbound LINE, QR, OCR, bank API, payment gateway, public portal, receipt/tax invoice, production object storage, monitoring, or deployment.
- E2E line-count cleanup remains explicitly deferred to a separate discovery/PR.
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
- Do not commit or push unless explicitly requested.
