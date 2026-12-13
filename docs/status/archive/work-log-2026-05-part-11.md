# Work Log Archive 2026-05

## 2026-05-24 - Current status sync after PR 139

- Updated current status after PR #139 merge to main HEAD `d758073 Harden customer detail summary loading`.
- This entry supersedes stale SEC-04 customer detail pre-merge wording above: SEC-04 customer detail summary loading is merged into `main`.
- Accepted proof: focused customer detail E2E `pnpm.cmd --filter web test:e2e -- e2e/customers/customer-detail-summary-overfetch.spec.ts --workers=1` returned 3 passed, 0 failed; full E2E `scripts/full-e2e-local.ps1 -Run` returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Implementation notes preserved: bounded `GET /customers/:id/detail-summary` added, jobs rows capped at 50, full aggregate metrics preserved, unit capping deferred to preserve the visible unit edit workflow, locations not capped, and legacy `GET /customers/:id` unchanged.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema/migration, job/payment state transition, deploy/secrets, `.local/secrets`, real customer data, or SEC-05 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-05 report-only dependency audit tooling

- Implemented report-only dependency audit tooling with `pnpm.cmd run security:audit:prod` and `pnpm.cmd run security:audit:all`.
- Audit commands completed with FINDINGS and did not upgrade, pin, or fix dependencies; `pnpm-lock.yaml`, CI workflows, deploy/secrets, `.local/secrets`, product/API/web behavior, and real customer data were not changed.
- Prod audit reported 17 advisories and all-deps audit reported 20 advisories; dependency triage and runtime pinning remain a separate next slice.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only.

## 2026-05-24 - Current status sync after PR 141

- Updated current status after PR #141 merge to main HEAD `5c2c19c Add report-only dependency audit tooling`.
- This entry supersedes stale SEC-05 local/lifecycle wording above: SEC-05 report-only dependency audit tooling is merged into `main`.
- Accepted audit proof remains FINDINGS, not fixed dependencies: prod audit reported 17 advisories (8 high, 7 moderate, 2 low), and all-deps audit reported 20 advisories (10 high, 8 moderate, 2 low), including `effect`, `next`, `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion`.
- No dependency upgrade, dependency pinning, `pnpm-lock.yaml` change, CI workflow, product/API/web behavior change, deploy/secrets change, `.local/secrets` access, or real customer data use is included; dependency triage and runtime pinning remain a separate next slice.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-05 Web runtime Next advisory slice

- Implemented the SEC-05 Web runtime Next advisory slice by bumping `apps/web` Next to `16.2.6`; `pnpm-lock.yaml` changed only for Next-related packages.
- Audit remains FINDINGS, not fully fixed dependencies: prod audit is reduced from 17 advisories to 4 and all-deps audit is reduced from 20 advisories to 7; Next advisories are removed, while `effect`, `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion` remain for separate slices.
- Focused dashboard smoke returned 1 passed; full E2E remains pending post-commit.
- No Prisma/effect fix, Express/qs/ip-address fix, dev-only advisory fix, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - Current status sync after PR 143

- Updated current status after PR #143 merge to main HEAD `7c9bd63 Bump Next runtime dependency`; this is PR #143 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 Web runtime Next pre-merge wording above: the slice is merged into `main`, `apps/web` Next is bumped to `16.2.6`, and Next advisories are removed.
- Accepted proof: focused dashboard smoke `pnpm.cmd --filter web test:e2e -- e2e/dashboard/dashboard-auth.spec.ts --workers=1` returned 1 passed (1.4s); full E2E `scripts/full-e2e-local.ps1 -Run` returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0. Cleanup completion is not claimed because exact cleanup output was not provided.
- Audit remains FINDINGS, not fully fixed dependencies: prod audit remains 4 advisories and all-deps audit remains 7 advisories, including `effect`, `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion`; remaining dependency fixes require separate slices.
- This is docs-only status cleanup; no product/API/web behavior, Prisma/effect fix, Express/qs/ip-address fix, postcss follow-up, dev-only advisory fix, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-05 Prisma/effect advisory fix

- Implemented the SEC-05 Prisma/effect advisory slice by bumping `@prisma/client` and `prisma` to `6.19.3`; `@prisma/config` now resolves `effect` to `3.21.0`.
- Audit output removed the `effect` advisory; remaining `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion` advisories are separate future slices.
- User-shell proof: `pnpm.cmd run db:generate` generated Prisma Client v6.19.3 successfully. Focused DB-backed E2E and full E2E remain pending post-commit.
- No override, Prisma v7 package bump, schema/migration change, app code change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only.

## 2026-05-24 - Current status sync after PR 145

- Updated current status after PR #145 merge to main HEAD `c3ff10a Bump Prisma dependencies for effect advisory`; this is PR #145 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 Prisma/effect local/pending wording above: the slice is merged into `main`, `@prisma/client` and `prisma` are bumped to `6.19.3`, and `@prisma/config` resolves `effect` to `3.21.0`.
- Accepted proof: user-shell `pnpm.cmd run db:generate` generated Prisma Client v6.19.3 successfully; focused DB-backed E2E returned 23 passed (3.4s); full E2E `scripts/full-e2e-local.ps1 -Run` returned 156 passed (1.1m), failed=0, skipped=0, did-not-run=0, exitCode=0.
- Audit state: the `effect` advisory is removed; remaining prod advisories are `ip-address`, `postcss`, and `qs`; remaining all-deps advisories are `fast-uri`, `brace-expansion`, `ip-address`, `postcss`, and `qs`.
- No override, Prisma v7 package bump, schema/migration change, product/API/web behavior change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included. `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion` remain separate future slices.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - SEC-05 qs advisory override slice

- Implemented the SEC-05 qs advisory slice by adding root `pnpm.overrides.qs = 6.15.2`; `pnpm-lock.yaml` now resolves `body-parser` and `express` to `qs@6.15.2`.
- Audit output removed the `qs` advisory, but audit remains FINDINGS: prod still has `ip-address` and `postcss`; all-deps still has `fast-uri`, `brace-expansion`, `ip-address`, and `postcss`.
- Validation passed locally for dependency audit, post-write review, diff check, line/context report-only checks, auto-cleanup report-only, web TypeScript noEmit, and API build. Full E2E remains pending post-commit.
- No `ip-address`, `postcss`, `fast-uri`, or `brace-expansion` fix, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - Current status sync after PR 147

- Updated current status after PR #147 merge to main HEAD `5f2e73a Override qs for security advisory`; this is PR #147 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 qs local/pending wording above: the slice is merged into `main`, root `pnpm.overrides.qs` pins `qs` to `6.15.2`, and `pnpm-lock.yaml` resolves `body-parser` and `express` to `qs@6.15.2`.
- Accepted proof: focused API E2E `pnpm.cmd --filter web test:e2e -- e2e/auth/reset-required-auth.spec.ts e2e/invoices/invoices-api-auth.spec.ts e2e/payments/customer-payment-link-api.spec.ts --workers=1` returned 23 passed (2.7s), 0 failed, 0 unexpected skipped; full E2E `scripts/full-e2e-local.ps1 -Run` returned 156 passed (1.0m), passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Audit state: the `qs` advisory is removed; remaining prod advisories are `ip-address` and `postcss`; remaining all-deps advisories are `fast-uri`, `brace-expansion`, `ip-address`, and `postcss`.
- No `ip-address`, `postcss`, `fast-uri`, or `brace-expansion` fix, product/API/web behavior change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included. Remaining advisory fixes are separate future slices.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - SEC-05 ip-address advisory parent bump

- Implemented the SEC-05 ip-address advisory slice by pinning `apps/api` `express-rate-limit` to `8.5.2`; `pnpm-lock.yaml` now resolves `express-rate-limit@8.5.2` to `ip-address@10.2.0`.
- Audit output removed the `ip-address` advisory, but audit remains FINDINGS: prod still has `postcss`; all-deps still has `fast-uri`, `brace-expansion`, and `postcss`.
- Validation passed locally for dependency audit, post-write review, diff check, line/context report-only checks, auto-cleanup report-only, web TypeScript noEmit, and API build. Focused API E2E and full E2E remain pending post-commit.
- No `postcss`, `fast-uri`, or `brace-expansion` fix, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - Current status sync after PR 149

- Updated current status after PR #149 merge to main HEAD `e8063bb Bump express-rate-limit for ip-address advisory`; this is PR #149 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 ip-address local/pending wording above: the slice is merged into `main`, `apps/api` `express-rate-limit` is pinned to `8.5.2`, and `pnpm-lock.yaml` resolves `express-rate-limit@8.5.2` to `ip-address@10.2.0`.
- Accepted proof: focused API E2E returned 27 passed (3.2s), 0 failed, 0 unexpected skipped; full E2E returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Audit state: the `ip-address` advisory is removed; prod audit remains FINDINGS with `postcss`; all-deps audit remains FINDINGS with `fast-uri`, `brace-expansion`, and `postcss`.
- No `postcss`, `fast-uri`, or `brace-expansion` fix, product/API/web behavior change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included. Remaining advisory fixes are separate future slices.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
