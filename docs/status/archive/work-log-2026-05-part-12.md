# Work Log Archive 2026-05

## 2026-05-25 - SEC-05 postcss advisory override slice

- Implemented the SEC-05 postcss advisory slice by adding root `pnpm.overrides.postcss = 8.5.10`; `pnpm-lock.yaml` now resolves `next@16.2.6` to `postcss@8.5.10`.
- Audit output removed the `postcss` advisory: prod audit returned PASS, while all-deps audit still reports FINDINGS for `fast-uri` and `brace-expansion`.
- Focused dashboard smoke returned 1 passed (1.9s), 0 failed, 0 unexpected skipped; full E2E returned 156 passed (1.1m), summary passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0, with the residual invoices-ui cleanup warning preserved and final git status clean.
- No `fast-uri` fix, `brace-expansion` fix, CI workflow, deploy/secrets change, `.local/secrets` access, product behavior change, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - Full E2E helper stderr handling

- Hardened `scripts/full-e2e-local.ps1` so non-fatal stderr warnings are preserved but no longer abort before Playwright summary parsing.
- The later full E2E rerun after process capture hardening returned a clean summary; the SEC-05 postcss slice remains pending PR lifecycle.

## 2026-05-25 - Full E2E helper process capture

- Hardened `scripts/full-e2e-local.ps1` to run Playwright through `Start-Process` with redirected stdout/stderr, preserving warning text without PowerShell aborting before summary parsing.
- User-shell full E2E returned 156 passed (1.1m), summary passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0, with the residual invoices-ui cleanup warning preserved and final git status clean. The SEC-05 postcss slice remains pending PR lifecycle.

## 2026-05-25 - Current status sync after PR 151

- Updated current status after PR #151 merge to main HEAD `2b6f675 Override postcss for security advisory`; this is PR #151 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 postcss pre-merge wording above: the slice is merged into `main`, root `pnpm.overrides.postcss` pins `postcss` to `8.5.10`, and `pnpm-lock.yaml` resolves `next@16.2.6` to `postcss@8.5.10`.
- Accepted proof: focused dashboard smoke returned 1 passed (1.1s), 0 failed, 0 unexpected skipped; full E2E returned 156 passed (1.1m), passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0, with the residual invoices-ui cleanup warning preserved and final git status clean.
- Audit state: prod audit returned PASS; all-deps audit remains FINDINGS only for `fast-uri` and `brace-expansion`.
- No `fast-uri` fix, `brace-expansion` fix, product/API/web behavior change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included. Remaining advisory fixes are separate future slices.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - F-01 payment review atomicity fix

- Implemented transaction-safe compare-and-swap payment review transitions so verify/reject update only `PENDING_VERIFICATION` payments matching payment id, invoice id, and invoice branch scope.
- Verify marks invoice `PAID` and creates `PAYMENT_VERIFIED` only after a successful CAS; reject creates `PAYMENT_REJECTED` only after a successful CAS; stale review attempts return `payment must be pending verification`.
- Added focused race E2E coverage for concurrent verify-vs-reject, replay denial, and single outbox event consistency.
- Accepted user-shell focused proof: `pnpm.cmd --filter web test:e2e -- e2e/payments/payment-notification-outbox.spec.ts --grep "concurrent verify and reject" --workers=1` returned 7 passed (1.8s), 0 failed, 0 skipped.
- Local static validation returned exit 0 for `git diff --check`, report-only line/context/auto-cleanup checks, web TypeScript noEmit, and API build; clean-tree full E2E proof was recorded later and supersedes the pending wording from this implementation entry.
- No schema/migration, auth/RBAC broad change, public upload behavior change, auto-paid, auto-reconcile, LINE/OCR/gateway/bank API, deploy/secrets, `.local/secrets`, status sync, or real customer data use is included.

## 2026-05-25 - F-01 validation status correction

- Corrected `docs/status/current-status.md` for PR #153 to record accepted full E2E proof: passed=157, failed=0, skipped=0, did-not-run=0, exitCode=0, with the residual invoices-ui cleanup warning preserved.
- This is a docs-only hook-required correction; no production code, E2E tests, broad docs cleanup, status-sync loop, or merge is included.

## 2026-05-26 - F-01 post-merge docs cleanup

- Recorded F-01 payment review atomicity as merged to `main` via PR #153 at merge commit `652947dfe286abf8197fec9ee68dc6a0e63bfed8`.
- Preserved accepted proof: focused concurrent verify/reject E2E returned 7 passed, and full E2E returned passed=157, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Cleanup warning remains a note only: fixture delete was incomplete and created users will be deactivated.
- This is docs-only post-merge wording cleanup; no production code, tests, broad status sync, archive, or unrelated baseline cleanup is included.

## 2026-05-26 - Invoices UI fixture cleanup warning fix

- Added invoices-ui fixture cleanup coverage for created notification events by passing `deleteNotificationEvents: true` to the existing payment fixture row cleanup.
- Files changed: `apps/web/e2e/helpers/invoices-ui-fixture/cleanup.ts`.
- Accepted focused E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/invoices/invoices-ui.spec.ts --workers=1` returned 8 passed, failed=0, skipped=0, did-not-run=0; cleanup warning was not visible in the provided output.
- Local static validation before commit returned exit 0 for `git diff --check`, context/line report-only checks, and web TypeScript noEmit.
- Accepted full E2E proof: `powershell -ExecutionPolicy Bypass -File scripts/full-e2e-local.ps1 -Run` returned 157 passed, failed=0, skipped=0, did-not-run=0, exitCode=0.
- No production code, dependency, deployment, safety gate or allowlist change, warning suppression, feature work, status sync, staging/pilot proof, or real customer data use is included. Local proof only.
- PR #154 is merged into `main` at `b11ea25f014c8cd65442a48c1a8be9a731131b47`; next step is to pause before unrelated status sync, dependency, deployment, or feature work.

## 2026-05-29 - SEC-05 fast-uri advisory override

- Added root `pnpm.overrides.fast-uri = 3.1.2`; `pnpm-lock.yaml` now resolves `fast-uri@3.1.2` and `ajv@8.18.0` to `fast-uri: 3.1.2`.
- Lockfile-only dependency resolution caused ESLint peer snapshot key normalization only; no parent version bump for `@nestjs/cli`, Angular devkit, ajv, eslint, glob, minimatch, or `brace-expansion` is included, and no production source, test, deployment, or secret changes are included.
- Local validation: `git diff --check` exit 0; line-limit check report-only with `over-limit=65`; context-budget check returned `OK=509, WARN=3, HIGH WARN=0`; auto-cleanup was report-only and made no edits; web TypeScript noEmit exit 0; API build exit 0.
- `security:audit:all` no longer reports `fast-uri`; it remains FINDINGS for separate future `brace-expansion` work. Prod audit was not run and remains BLOCKED/not run.
- Accepted Full E2E proof for PR #155 returned 157 passed, failed=0, skipped=0, did-not-run=0, exitCode=0. PR #155 is merged into `main` at `537c5833d799e1098eaf6638db4a8523c771797e`; no staging proof or real customer data use is included.

## 2026-05-30 - SEC-05 brace-expansion targeted override

- Added only root `pnpm.overrides["minimatch@10.2.5>brace-expansion"] = 5.0.6`; no broad `brace-expansion` override, fast-uri work, parent package bump, production source, test, deployment, secret, or credential change is included.
- `pnpm-lock.yaml` now resolves `minimatch@10.2.5` to `brace-expansion@5.0.6`; `minimatch@3.1.5` still resolves to `brace-expansion@1.1.14`.
- Validation: `pnpm.cmd install --lockfile-only --ignore-scripts` exit 0 with existing ESLint peer warnings; `git diff --check` exit 0; line-limit check report-only with `over-limit=65`; context-budget check returned `OK=509, WARN=3, HIGH WARN=0`; auto-cleanup was report-only and made no edits; web TypeScript noEmit exit 0; API build exit 0.
- `pnpm.cmd run security:audit:all` returned PASS and no longer reports `brace-expansion`. Prod audit was not run and remains BLOCKED/not run.
- PR #156 is merged to `main` at merge commit `72215d29e6e562b412cdf391227759fbc89000a0`; the brace-expansion targeted override is merged. Accepted Full E2E proof returned 157 passed, failed=0, skipped=0, did-not-run=0, exitCode=0. Merged slice scope was package.json, pnpm-lock.yaml, and hook-required status docs; prod audit remains BLOCKED/not run, staging/pilot proof remains NOT AVAILABLE/BLOCKED and not claimed, and this docs correction is not a broad status-sync loop.
