# Current Project Status

Updated: 2026-05-11

## Current Checkpoint
- Current branch for this work: `feat/customer-public-slip-upload`.
- Current HEAD before this Customer Payment Portal PR 2 foundation: `f375e27 feat(customer-payments): add public invoice payment link foundation`.
- Working tree was clean before this Customer Payment Portal PR 2 update.
- `v1.0.0-demo` is the final Airbiz Service OS v1 Demo Release tag.
- Current slice adds Customer Payment Portal PR 2 foundation: public slip upload by token using the existing public invoice payment link, creating `PENDING_VERIFICATION` evidence only.
- The generated E2E artifact cleanup is merged: `apps/web/test-results/.last-run.json` is no longer tracked and `apps/web/debug.log` is ignored.
- The stabilization slice fixed full E2E stability after the invoice/payment/reminder product-core work.
- The invoice creation UI test now scopes the issued-invoice total assertion to the invoice summary so the Thai payment instruction card does not create an ambiguous locator.
- The API global rate-limit default remains `300` outside test mode, while `NODE_ENV=test` gets a higher default to avoid false 429 failures during the local full Playwright suite.
- Prisma schema, migration files, package files, and dependencies are unchanged in this PR 2 slice.

## Validation Baseline
- User-provided full E2E output before the fix showed locator ambiguity in `invoice-create-ui.spec.ts` and global 429 rate-limit failures later in the suite.
- `git diff --check` passed.
- `pnpm.cmd --filter api build` passed.
- `pnpm.cmd --filter web exec tsc --noEmit` passed.
- Focused Playwright through `scripts/run-validation.ps1 -PlaywrightSpec e2e/invoice-create-ui.spec.ts` passed with `4 passed, 0 failed, 0 skipped`.
- User reran the full Playwright suite after the fix; result was `43 passed, 1 failed, 47 skipped, 3 did not run`, so the run is not full-suite proof.
- The full-suite attempt was blocked by dirty working-tree safety gates for `apps/api/src/main.ts` and `apps/web/e2e/invoice-create-ui.spec.ts`; the invoice-create UI tests did pass in that run.
- The same rerun still showed 429 responses later in technician tests, which indicates the API runtime likely did not load the new test-mode rate-limit default or was started with a lower explicit `API_RATE_LIMIT_MAX`.
- A later focused validation debug run showed the stuck-on-job-page failure was a validation environment host mismatch: the browser POST to `/invoices` returned 401 when the Playwright cookie host did not match the API host used by the running web client.
- The final focused validation loaded local env values without printing them and aligned `PLAYWRIGHT_API_URL` / `PLAYWRIGHT_BASE_URL` to `127.0.0.1`; `invoice-create-ui.spec.ts` then passed with `4 passed, 0 failed, 0 skipped`.
- Clean-tree full E2E passed with `94 passed`.
- Successful full E2E runtime used `API_RATE_LIMIT_MAX=3000`, consistent `127.0.0.1` hosts, and did not enable MFA/TOTP for the non-MFA run path where it interfered with the test environment.
- `scripts/check-context-budget.ps1` passed as warning-only; latest summary: `OK=162, WARN=9, HIGH WARN=1`.
- `scripts/auto-cleanup.ps1` passed and remained report-only.
- This Customer Payment Portal PR 2 foundation adds public slip upload by token only; it does not claim public customer web page, customer upload UI, staff payment-link UI, real LINE sending, auto-paid behavior, OCR, bank API/payment gateway, PromptPay QR, production object storage, notification queue, or full portal E2E.
- Focused API/security spec `e2e/customer-payment-link-api.spec.ts` passed with `6 passed, 0 failed, 0 skipped` after the local API runtime was started with the latest code/schema.
- Current PR 2 validation so far: `git diff --check` passed; `pnpm.cmd --dir prisma run generate` passed; `pnpm.cmd --filter api build` passed; `pnpm.cmd --filter web exec tsc --noEmit` passed; `scripts/check-context-budget.ps1` passed warning-only with `OK=161, WARN=10, HIGH WARN=1`; `scripts/auto-cleanup.ps1` passed report-only.
- Current PR 2 focused Playwright proof passed after API runtime was reachable: `e2e/customer-payment-link-api.spec.ts` passed with `9 passed, 0 failed, 0 skipped`.
- Earlier PR 2 focused attempts were not valid proof: one skipped `8 skipped` due `database-url-missing`, then another skipped `8 skipped` due `api-health-unreachable` after loading local DB env without printing values.
- Current PR 2 regression attempt `e2e/invoices-api-auth.spec.ts` is not valid proof yet: `7 skipped` due dirty-working-tree safety gate blocking `apps/api/src/invoices/public-invoices.controller.ts` and `apps/web/e2e/customer-payment-link-api.spec.ts`.

## Active Risks
- If full E2E is rerun, keep API/Web/Playwright hosts consistent and keep test runtime env separate from production.
- Use `scripts/full-e2e-local.ps1 -DryRun` before local full E2E; run the suite only with explicit `-Run`.
- Actual staging/business-use deployment remains blocked until customer payment portal scope, notification strategy, monitoring/alerting plan, persistent slip storage, hosting target, domains, CORS/cookie strategy, TLS, secrets handling, backup/restore alert path, account separation, and access restriction are decided.
- Customer-facing web page, staff payment-link UI, endpoint-specific public rate limiting, real customer self-service, real LINE sending, notification sending, payment automation, OCR, and bank API claims remain blocked until the related readiness gates are explicitly implemented and validated.
- Generated E2E artifacts should remain unstaged and cleaned after local runs.
- Actual screenshot image files are not included yet; `docs/screenshots-checklist.md` is a manual capture checklist.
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
- Commit Customer Payment Portal PR 2 after final staging checks, then rerun `e2e/invoices-api-auth.spec.ts` on a clean tree for regression proof.
