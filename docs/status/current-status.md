# Current Project Status
Updated: 2026-05-24

## Current Baseline

- Branch baseline: `main`.
- Latest baseline: `c3ff10a Bump Prisma dependencies for effect advisory`.
- PR #90 is merged with secure staging readiness tools and PT-1; PR #94 is merged with PT-3 outcome clarity; PR #96 is merged with PT-4 queue guidance; PR #98 is merged with OD-1 dashboard next actions; PR #100 is merged with the local rehearsal prep checklist; PR #102 is merged with TJF-1 technician job next steps guidance; PR #104 is merged with TJF-2 technician completion evidence guidance; PR #105 is merged with TJF-3 technician photo evidence upload clarity; PR #108 is merged with JOF-1 job operational next-action guidance; PR #110 is merged with CSL-1 customer service-location flow guidance; PR #112 is merged with INV-1 invoice operational next-action guidance; PR #114 is merged with ROP-1 service jobs report guidance; PR #115 is merged with the job detail readonly assertion fix; PR #116 is merged with status sync after that fix; PR #117 is merged with PERF-1A dashboard summary; PR #118 is merged with session handoff guardrails; PR #119 is merged with E2E API wait stability; PR #121 is merged with the controlled pilot prerequisite audit artifact; PR #122 is merged with status sync after PR #121; PR #123 is merged with PERF-1 reports drilldown cap; PR #125 is merged with PERF-1 jobs bounded list summary; PR #127 is merged with PERF-1 `/jobs/form-options` dependent loading; PR #128 is merged with status sync after PR #127; PR #129 is merged with SEC-01 technician branch isolation; PR #131 is merged with SEC-02 sessionVersion revocation; PR #133 is merged with SEC-03 job photo upload/storage hardening; PR #137 is merged with SEC-04 customer list hardening; PR #139 is merged with SEC-04 customer detail summary loading; PR #141 is merged with SEC-05 report-only dependency audit tooling; PR #143 is merged with the SEC-05 Web runtime Next advisory fix; PR #145 is merged with the SEC-05 Prisma/effect advisory fix.
- Pilot Gate A-G docs are complete and merged.
- Controlled pilot rehearsal discovery is complete and the rehearsal plan is ready.
- Controlled pilot rehearsal result template is merged.
- UI-1 Airbiz design docs and unimported token scaffold are merged.
- Safe staging-demo secret generator is added for local operator-only setup; generated values stay under ignored `.local/secrets`, and console output is labels/paths only.
- Placeholder-only staging deployment scaffold is added with no secrets; official rehearsal remains NO-GO until prerequisites 1-7 receive operator/environment READY confirmation.
- VPS/staging purchase is deferred due to no budget; future VPS requirements are documented, but prerequisites 1-7 remain not READY.
- Payment Trust UI Clarity PT-1 is completed and merged as copy/status guidance only; no payment transition, API, DB, schema, auth/RBAC, LINE/OCR/gateway/bank API, auto-paid, or auto-reconcile behavior changed.
- Payment Trust PT-2 verify confirmation guard is completed and merged as a UI-only inline confirmation before the existing staff verify API; reject behavior, API, DB, schema, auth/RBAC, branch scope, and payment state transitions are unchanged.
- Payment Trust PT-3 outcome clarity, PT-4 queue guidance, OD-1 dashboard next actions, TJF-1 technician job next steps guidance, TJF-2 technician completion evidence guidance, TJF-3 technician photo evidence upload clarity, TJF-4 technician post-completion guidance, JOF-1 job operational next-action guidance, CSL-1 customer service-location flow guidance, INV-1 invoice operational next actions, and ROP-1 service jobs report guidance are display-only/UI-navigation changes; TJF-3 clarifies job-site evidence upload, file type/size guidance, and evidence copy, TJF-4 clarifies completed-job evidence review, JOF-1 adds job-detail next-action guidance, CSL-1 clarifies customer -> service location -> job next actions, INV-1 clarifies invoice/payment next actions, and ROP-1 clarifies service jobs report next actions. The latest job detail readonly E2E assertion fix is test/status-only. API, DB, schema, auth/RBAC, branch scope, branch ownership, job state transitions, and payment state transitions are unchanged.
- Local rehearsal prep checklist is added for local demo-like preparation only; local proof is not official staging or controlled pilot rehearsal proof, and controlled pilot rehearsal remains NO-GO until prerequisites 1-7 receive operator/environment READY confirmation.
- PERF-1A dashboard summary is merged into `main`. It adds a bounded read-only `GET /jobs/dashboard-summary` endpoint and updates `/dashboard` SSR to stop fetching the full jobs list. API/DB schema, payment transitions, job state transitions, real integrations, official rehearsal, and real customer data remain unchanged.
- PERF-1 reports drilldown cap is merged into `main` via PR #123 with focused reports E2E proof from user shell: 7 passed (3.6s), 0 failed, 0 skipped. Service jobs summary drilldown is capped to 50 rows while summary totals remain full aggregate totals. API/DB schema, auth/RBAC, payment transitions, job transitions, official rehearsal, and real customer data remain unchanged.
- PERF-1 jobs bounded list summary is merged into `main` via PR #125 squash commit `98f301c Cap jobs page list summary`. It adds read-only `GET /jobs/list-summary`, keeps aggregate metrics full-branch, caps rendered `/jobs` rows server-side at 50, and leaves existing `GET /jobs` plus `/jobs/form-options` contracts unchanged. No schema/migration, auth/RBAC behavior, branch scope, job/payment transition, deploy/secrets, or real customer data behavior changed.
- PERF-1 `/jobs/form-options` dependent loading is merged into `main` via PR #127 squash commit `75cde30 Add dependent jobs form option loading`. It adds bounded/dependent form-option loading while preserving the existing `GET /jobs/form-options` contract, `POST /jobs` server behavior, auth/RBAC, and branch scope; no schema/migration, job/payment transition, deploy/secrets, real customer data, or `/customers` work is included.
- SEC-01 technician branch isolation is merged into `main` via PR #129 squash commit `f56c9f5 Enforce technician branch isolation`. Privileged technician read/detail/photo paths now require technician/job/photo access to match `request.user.branchId`; same-branch OWNER/ADMIN/DISPATCHER access, technician own access, and technician cross-technician denial are preserved. Focused user-shell E2E proof returned 3 passed, and full E2E returned 145 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully. No schema/migration, broad auth/RBAC change, job/payment transition, deploy/secrets, `.local/secrets`, real customer data, or `/customers` work is included.
- SEC-02 sessionVersion revocation is merged into `main` via PR #131 squash commit `f9b1596 Enforce session version revocation`. It adds `User.sessionVersion`, includes the version in signed session cookies, rejects missing/mismatched session versions, revokes valid current sessions on logout, and revokes stale pre-reset sessions on password reset completion. Focused reset/session revocation E2E returned 6 passed, MFA regression E2E returned 16 passed, and full E2E returned 146 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully.
- SEC-03 job photo upload/storage hardening is merged into `main` via PR #133 squash commit `ba9715d Harden job photo upload storage validation`. It adds PNG/JPEG/WebP magic-byte validation, rejects spoofed or mismatched MIME/signature uploads, keeps size/photoType validation, adds `X-Content-Type-Options: nosniff` to protected photo responses, and uses `writeFile` with `{ flag: 'wx' }`. Focused SEC-03 E2E returned 2 passed, 0 failed, 0 unexpected skipped; full E2E returned 148 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with cleanup completed successfully.
- SEC-04 invoice list hardening is merged into `main` via PR #135 squash commit `9038fbc Harden invoice list summary loading`. It adds bounded staff `GET /invoices/list-summary`, updates `/invoices` to use the bounded summary, keeps legacy `GET /invoices`, invoice detail, payment verify/reject, public payment token, and slip upload/verification behavior unchanged, adds report-only `scripts/sec-post-write-review.ps1`, and tightens invoice E2E safety allowlists to exact paths. Focused invoices API E2E returned 8 passed; focused invoices UI E2E returned 8 passed with a residual fixture cleanup warning that created users will be deactivated; full E2E returned 149 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with cleanup completed successfully; `sec-post-write-review.ps1` returned warnings=0.
- SEC-04 customer list hardening is merged into `main` via PR #137 squash commit `d7586f6 Harden customer list reads`. It adds bounded staff `GET /customers/list-summary`, bounded customer form search via `GET /customers/options`, keeps aggregate metrics full-branch, caps rendered customer rows at 50, and preserves legacy `GET /customers` plus `GET /customers/:id` behavior. Focused customer E2E returned 7 passed, 0 failed, 0 unexpected skipped; full E2E returned passed=153, failed=0, skipped=0, did-not-run=0, exitCode=0; `scripts/clean-generated.ps1` ran and git status remained clean.
- SEC-04 customer detail summary loading is merged into `main` via PR #139 squash commit `d758073 Harden customer detail summary loading`. It adds bounded `GET /customers/:id/detail-summary`, caps customer detail jobs at 50 while preserving full aggregate metrics, defers unit capping to preserve the visible unit edit workflow, leaves locations uncapped, and preserves legacy `GET /customers/:id`. Focused customer detail E2E returned 3 passed, 0 failed; full E2E returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0.
- SEC-05 report-only dependency audit tooling is merged into `main` via PR #141 squash commit `5c2c19c Add report-only dependency audit tooling`. It adds `security:audit:prod` and `security:audit:all`; prod audit reported FINDINGS with 17 advisories (8 high, 7 moderate, 2 low) and all-deps audit reported FINDINGS with 20 advisories (10 high, 8 moderate, 2 low), including `effect`, `next`, `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion`. Dependencies were not fixed, upgraded, or pinned; `pnpm-lock.yaml` was untouched; no CI workflow was added. Dependency triage and runtime pinning remain a separate next slice.
- SEC-05 Web runtime Next advisory slice is merged into `main` via PR #143 squash commit `7c9bd63 Bump Next runtime dependency`. `apps/web` Next is bumped to `16.2.6`, Next advisories are removed, prod audit remained FINDINGS with 4 advisories and all-deps audit remained FINDINGS with 7 advisories at that point. Focused dashboard smoke returned 1 passed (1.4s), and full E2E returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0. Express/qs/ip-address, postcss follow-up, dev-only advisories, and CI workflow remain separate future slices; dependencies are not fully fixed.
- SEC-05 Prisma/effect advisory fix is merged into `main` via PR #145 squash commit `c3ff10a Bump Prisma dependencies for effect advisory`. `@prisma/client` and `prisma` are bumped to `6.19.3`, `@prisma/config` resolves `effect` to `3.21.0`, and the `effect` advisory is removed from audit output. No override was used, Prisma v7 was not used, and no schema/migration changes were made. Remaining prod advisories are `ip-address`, `postcss`, and `qs`; remaining all-deps advisories are `fast-uri`, `brace-expansion`, `ip-address`, `postcss`, and `qs`. These remaining advisory fixes are separate future slices; official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- SEC-05 qs advisory slice is implemented locally but not merged yet: root `pnpm.overrides.qs` pins `qs` to `6.15.2`, `pnpm-lock.yaml` resolves `body-parser` and `express` to `qs@6.15.2`, and the `qs` advisory is removed. Audits still report FINDINGS: prod has `ip-address` and `postcss`; all-deps has `fast-uri`, `brace-expansion`, `ip-address`, and `postcss`. Full E2E is pending post-commit; official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- The local full E2E helper now uses existing `GET /health` for API readiness and treats HTTP responses with status codes as reachable; this is a scoped validation helper fix, not a product API behavior change.
- Generated test cleanup handling is fixed so ignored/untracked `apps/web/test-results/.last-run.json` is removed when present instead of restored from git; this is post-E2E cleanup tooling only.
- E2E API wait stability patch remains test-only. It adds shared E2E API pathname matching and an exact-path safety-gate allowlist for the patch; production API, DB/schema, auth/RBAC, branch scope, payment transitions, and job transitions are unchanged.
- Product feature work and Design.md/public launch work have not resumed after the pilot-readiness docs gates.
- `scripts/check-line-limit.ps1 -Enforce` remains disabled.
- `v1.0.0-demo` is the original Airbiz Service OS v1 Demo Release tag and must not be moved.

## Completed Checkpoints

- E2E critical cleanup is complete.
- E2E specs are organized by domain folders under `apps/web/e2e/`.
- Root-level `apps/web/e2e/*.spec.ts` count is 0.
- Pilot readiness gate audit is merged.
- Pilot Gate A deployment/access decision is merged.
- Pilot Gate B backup/restore and data separation decision is merged.
- Pilot Gate C secrets/env deployment checklist is merged.
- Pilot Gate D persistent upload storage decision is merged.
- Current status sync after Gate D is merged.
- Pilot Gate E monitoring and incident path decision is merged.
- Pilot Gate F one-page pilot operator guide is merged.
- Pilot Gate G staging smoke checklist is merged.
- Current status sync after Gate G is merged.
- Pilot rehearsal result template is merged.
- UI-1 Airbiz design direction, component map, and unimported token scaffold are merged.

## Product Baseline

- Airbiz is an MVP/internal tool and controlled pilot candidate, not production-ready SaaS.
- Airbiz is ready for controlled pilot rehearsal with demo-like data only.
- Real customer data remains blocked until rehearsal results and operational proof are recorded.
- Customer, job, technician, invoice, payment-link, slip upload, and manual payment review foundations exist.
- Public `/pay/[token]` foundation exists with customer-safe invoice data and public slip upload by token.
- Staff protected slip viewing, payment verification, and payment rejection paths exist.
- Reminder behavior remains dry-run only.

## Payment Trust Rules

- Slip image is evidence only.
- Payment Intent is expected-payment metadata only.
- Notification events are internal audit/outbox metadata only.
- Notification events are not delivery proof and are not payment proof.
- Public upload remains `PENDING_VERIFICATION` only.
- Invoice `PAID` still requires explicit staff verification.
- Payment Intent does not prove money arrived and does not auto-mark invoices `PAID`.
- Uncertain cases must fail closed into manual review instead of marking an invoice `PAID`.
- No real LINE sending, worker/scheduler, bank/payment gateway, OCR, auto-paid behavior, schema/migration, or storage migration is included.

## Latest Known Proof

- PT-1 focused E2E proof from user shell: 5 passed for customer payment page and customer payment happy path specs.
- PT-2/PT-3/PT-4 focused E2E proof from user shell: PT-2 13 passed across invoice/payment review specs; PT-3 7 passed for invoice UI spec; PT-4 5 passed for pending payment review queue spec; TJF-1 focused technician E2E proof from user shell: 3 passed; TJF-2 focused technician E2E proof passed in user shell; TJF-3 focused technician E2E proof from user shell: 3 passed, 0 failed, 0 skipped; TJF-4 focused technician E2E proof from user shell: 2 passed, 0 failed, 0 skipped; JOF-1 focused E2E proof from user shell: 5 passed (3.0s), 0 failed, 0 skipped; CSL-1 focused customer E2E proof from user shell: 1 passed, 0 failed, 0 skipped; INV-1 focused invoice E2E proof from user shell: 8 passed (4.6s), 0 failed, 0 skipped; ROP-1 focused reports E2E proof from user shell: 6 passed (3.5s), 0 failed, 0 skipped; latest job detail readonly focused E2E proof from user shell: 2 passed (1.9s), 0 failed, 0 skipped; PERF-1A focused dashboard E2E proof from user shell: 1 passed (3.8s), 0 failed, 0 skipped; E2E API wait stability focused proof from user shell: 5 passed (5.9s), 0 failed, 0 skipped; PERF-1 reports drilldown cap focused reports E2E proof from user shell: 7 passed (3.6s), 0 failed, 0 skipped; PERF-1 jobs bounded list summary focused E2E proof from user shell: 2 passed (2.5s).
- Full E2E is not rerun for PT-2/PT-3/PT-4 and full local Playwright was not run for the PERF-1 reports drilldown cap or PERF-1 jobs bounded list summary slices.
- Latest known full local E2E proof from user shell for PR #145: `scripts/full-e2e-local.ps1 -Run` returned 156 passed (1.1m), failed=0, skipped=0, did-not-run=0, exitCode=0. This is local-only proof, not official staging or controlled pilot rehearsal proof.
- SEC-01 user-shell proof: focused E2E `pnpm.cmd --filter web test:e2e -- e2e/technicians/technician-branch-isolation.spec.ts --workers=1` returned 3 passed; full E2E `scripts/full-e2e-local.ps1 -Run` returned 145 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully. Local proof remains local-only, not official staging or controlled pilot proof.
- SEC-04 user-shell proof: invoices API E2E returned 8 passed, 0 failed, 0 unexpected skipped; invoices UI E2E returned 8 passed, 0 failed, 0 unexpected skipped, with a residual fixture cleanup warning that created users will be deactivated; full E2E returned 149 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with cleanup completed successfully; `sec-post-write-review.ps1` returned warnings=0. Local proof remains local-only, not official staging or controlled pilot proof.
- SEC-04 customer list hardening follow-up is merged into `main` via PR #137. Focused customer E2E returned 7 passed, 0 failed, 0 unexpected skipped; full E2E returned passed=153, failed=0, skipped=0, did-not-run=0, exitCode=0; `scripts/clean-generated.ps1` ran and git status remained clean. Local proof remains local-only, not official staging or controlled pilot proof.
- SEC-04 customer detail summary proof from user shell: focused `pnpm.cmd --filter web test:e2e -- e2e/customers/customer-detail-summary-overfetch.spec.ts --workers=1` returned 3 passed, 0 failed; full E2E `scripts/full-e2e-local.ps1 -Run` returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0. Local proof remains local-only, not official staging or controlled pilot proof.
- SEC-02 user-shell proof: focused reset/session revocation E2E `pnpm.cmd --filter web test:e2e -- e2e/auth/reset-required-auth.spec.ts --workers=1` returned 6 passed; MFA regression E2E `pnpm.cmd --filter web test:e2e -- e2e/auth/mfa-setup-ui.spec.ts e2e/auth/mfa-recovery-codes.spec.ts e2e/auth/mfa-totp-auth.spec.ts --workers=1` returned 16 passed; full E2E `scripts/full-e2e-local.ps1 -Run` returned 146 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully. Local proof remains local-only, not official staging or controlled pilot proof.
- SEC-03 user-shell proof: focused E2E `pnpm.cmd --filter web test:e2e -- e2e/technicians/technician-photo-storage-hardening.spec.ts --workers=1` returned 2 passed, 0 failed, 0 unexpected skipped; full E2E `scripts/full-e2e-local.ps1 -Run` returned 148 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with cleanup completed successfully. Local proof remains local-only, not official staging or controlled pilot proof.
- SEC-05 Web runtime Next proof: focused dashboard smoke `pnpm.cmd --filter web test:e2e -- e2e/dashboard/dashboard-auth.spec.ts --workers=1` returned 1 passed (1.4s); full E2E `scripts/full-e2e-local.ps1 -Run` returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0. Audit remains FINDINGS with Next advisories removed, prod audit at 4 advisories, and all-deps audit at 7 advisories. Local proof remains local-only, not official staging or controlled pilot proof.
- SEC-05 Prisma/effect proof from PR #145: user-shell `pnpm.cmd run db:generate` generated Prisma Client v6.19.3 successfully; focused DB-backed E2E `pnpm.cmd --filter web test:e2e -- e2e/auth/reset-required-auth.spec.ts e2e/jobs/jobs-api-auth.spec.ts e2e/invoices/invoices-api-auth.spec.ts --workers=1` returned 23 passed (3.4s); full E2E `scripts/full-e2e-local.ps1 -Run` returned 156 passed (1.1m), failed=0, skipped=0, did-not-run=0, exitCode=0. Audit output removed the `effect` advisory and remains FINDINGS for separate future slices.
- PERF-1 jobs bounded list summary local static proof: `git diff --check` exit 0; `scripts/check-line-limit.ps1` exit 0 report-only with `over-limit=67`; `scripts/check-context-budget.ps1` exit 0 with `OK=460, WARN=2, HIGH WARN=0`; `scripts/auto-cleanup.ps1` exit 0 report-only with no files modified; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0 with no output; `pnpm.cmd --dir apps/api run build` exit 0 with `nest build`.
- PERF-1 `/jobs/form-options` dependent loading focused user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/jobs/jobs-api-auth.spec.ts --workers=1` returned 9 passed.
- Full E2E helper fix dry-run proof: `scripts/full-e2e-local.ps1 -DryRun` reported API `/health` reachable with status 200 and did not start Playwright.
- Latest known line-limit/context reports remain report-only with `over-limit=67`, `WARN=2`, and `HIGH WARN=0`.
- Remaining line-limit debt is tracked in `docs/agent/line-limit-debt-register.md`.

## Active Risks

- Real customer data remains blocked until rehearsal results and operational proof are recorded.
- Controlled pilot rehearsal has not been run yet.
- Rehearsal prerequisites still need confirmation: private staging URL, HTTPS, demo/real-data separation, and demo accounts by role.
- Rehearsal prerequisites still need named owners or paths for backup/restore, upload storage, and incident channel.
- Operational proof still needs CORS, cookie behavior, PostgreSQL plus upload-root recovery, secrets/env separation, and persistent backup-safe upload storage.
- Endpoint-specific public rate limiting, real LINE sending, notification worker/scheduler, production object storage, and further Payment Trust hardening remain future work.
- Payment automation, OCR, bank API/payment gateway claims, PromptPay QR generation, receipt/tax invoice platform, public SaaS registration, and auto-paid behavior remain deferred.
- Existing `invoices-ui` cleanup warning remains intentionally out of scope.
- UI-1 token CSS is intentionally not imported yet, so no UI behavior change is included.

## Safest Next Step

- Next step is to pause before dependency triage, runtime pinning, unrelated security fixes, or another status-sync loop solely to chase this docs merge commit.
- Keep session handoff, PR hygiene, merge/sync cleanup, and independent review guidance in `docs/agent/workflow/session-handoff-and-review.md` current as agent workflow evolves.
- Use `docs/pilot-rehearsal-prerequisite-audit.md` to collect operator/environment evidence for prerequisites 1-7; after all are READY, run controlled pilot rehearsal with demo-like data using `docs/pilot-staging-smoke-checklist.md` and record results with `docs/pilot-rehearsal-result-template.md` before any real customer data is used.
- Defer UI implementation and Design.md/public launch work until pilot readiness gates are closed and controlled pilot feedback exists.
- Do not start product feature work, public SaaS registration, real LINE sending, OCR, gateway, bank API, auto-reconcile, or auto-paid behavior without explicit approval and a separate design gate.

## Archive Pointers

- Historical work-log sections are stored under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`; older existing archive remains at `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.
