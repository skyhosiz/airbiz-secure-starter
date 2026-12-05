# Work Log Archive 2026-05

## 2026-05-21 - Current status sync after PR 127

- Updated current status after PR #127 merge to main HEAD `75cde30 Add dependent jobs form option loading`.
- Removed stale branch/commit/rerun wording and recorded accepted user-shell full E2E proof: `scripts/full-e2e-local.ps1 -Run` returned 142 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema, payment/job state transition, deploy/secrets, `.local/secrets`, real customer data, or `/customers` work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- Next step: proceed with the PowerShell operator-proof runbook audit and read-only full repository security audit.

## 2026-05-22 - SEC-01 technician branch isolation

- Implemented SEC-01 branch isolation for privileged technician read/detail/photo paths so technician lookup must match the request branch, job lookup must match technician/job/branch, and photo file lookup scopes through job technician/branch.
- Files changed: technician job/photo API services/controllers, focused technician branch-isolation E2E helpers/spec, and this minimal status entry required before commit.
- Focused user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/technicians/technician-branch-isolation.spec.ts --workers=1` returned 3 passed.
- Full E2E is pending post-commit; local proof remains local-only, not official staging or pilot proof.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and no schema/migration, broad auth/RBAC change, job/payment transition, deploy/secrets, `.local/secrets`, real customer data, or `/customers` work changed.
- Next step: commit the reviewed SEC-01 diff, rerun static/build validation and full E2E, then continue PR lifecycle only if clean.

## 2026-05-22 - Current status sync after PR 129

- Updated current status after PR #129 merge to main HEAD `f56c9f5 Enforce technician branch isolation`.
- Replaced stale SEC-01 pre-merge wording with accepted proof: focused SEC-01 E2E returned 3 passed; full E2E `scripts/full-e2e-local.ps1 -Run` returned 145 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema, payment/job state transition, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-02 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- Next step: do not start SEC-02, `/customers`, unrelated security fixes, or a baseline-only status-sync loop without explicit approval.

## 2026-05-22 - SEC-02 sessionVersion revocation

- Implemented SEC-02 session revocation with `User.sessionVersion`, signed-cookie version checks, logout revocation for valid current sessions, and password-reset completion revocation.
- Focused reset/session revocation user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/auth/reset-required-auth.spec.ts --workers=1` returned 6 passed.
- MFA regression user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/auth/mfa-setup-ui.spec.ts e2e/auth/mfa-recovery-codes.spec.ts e2e/auth/mfa-totp-auth.spec.ts --workers=1` returned 16 passed.
- Full E2E is pending post-commit; do not claim PR merged yet.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-22 - Current status sync after PR 131

- Updated current status after PR #131 merge to main HEAD `f9b1596 Enforce session version revocation`.
- Replaced stale SEC-02 pre-merge wording with accepted proof: focused reset/session revocation E2E returned 6 passed; MFA regression E2E returned 16 passed; full E2E `scripts/full-e2e-local.ps1 -Run` returned 146 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema beyond the already-merged SEC-02 migration, payment/job state transition, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-03 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- Next step: do not start SEC-03, `/customers`, unrelated security fixes, or a baseline-only status-sync loop without explicit approval.

## 2026-05-23 - SEC-03 job photo upload storage hardening

- Implemented SEC-03 job photo upload/storage hardening with PNG/JPEG/WebP magic-byte validation, spoofed MIME rejection, MIME/signature mismatch rejection, protected photo `nosniff`, and local write `{ flag: 'wx' }`.
- Focused user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/technicians/technician-photo-storage-hardening.spec.ts --workers=1` returned 2 passed.
- Full E2E is pending post-commit; do not claim PR merged yet.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- No schema/migration, auth/RBAC, job/payment state transition, EXIF stripping, storage key redesign, object storage migration, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-04 work changed.

## 2026-05-23 - Current status sync after PR 133

- Updated current status after PR #133 merge to main HEAD `ba9715d Harden job photo upload storage validation`.
- This entry supersedes stale SEC-03 pre-merge wording above: SEC-03 job photo upload/storage hardening is merged into `main`.
- Accepted proof: focused SEC-03 E2E returned 2 passed, 0 failed, 0 unexpected skipped; full E2E `scripts/full-e2e-local.ps1 -Run` returned 148 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with cleanup completed successfully.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema/migration, job/payment state transition, EXIF stripping, storage key redesign, object storage migration, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-04 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-23 - SEC-04 invoice list hardening

- Implemented SEC-04 invoice list hardening with bounded staff `GET /invoices/list-summary`, explicit select, 50-row cap, latest payment only, and no full payment history in the list summary.
- Updated `/invoices` to use the bounded summary while preserving legacy `GET /invoices`, invoice detail, payment verify/reject, public payment token, and slip upload/verification behavior.
- Added report-only `scripts/sec-post-write-review.ps1` and tightened invoice E2E safety allowlists to exact paths; the script reports warnings=0.
- Focused user-shell proof: invoices API E2E returned 8 passed; invoices UI E2E returned 8 passed with a residual fixture cleanup warning that created users will be deactivated, not a test failure.
- Full E2E is pending post-commit; do not claim PR merged yet.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-23 - Current status sync after PR 135

- Updated current status after PR #135 merge to main HEAD `9038fbc Harden invoice list summary loading`.
- This entry supersedes stale SEC-04 pre-merge wording above: SEC-04 invoice list hardening is merged into `main`.
- Accepted proof: focused invoices API E2E returned 8 passed; focused invoices UI E2E returned 8 passed with a residual fixture cleanup warning that created users will be deactivated, not a test failure; full E2E `scripts/full-e2e-local.ps1 -Run` returned 149 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with cleanup completed successfully; `scripts/sec-post-write-review.ps1` returned warnings=0.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema/migration, job/payment state transition, public payment token behavior, slip upload/verification behavior, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-05 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-04 customer list hardening follow-up

- Implemented bounded customer list reads with `/customers/list-summary` and bounded customer form search with `/customers/options`, preserving legacy `GET /customers` and `GET /customers/:id`.
- Focused customer E2E user-shell proof on the latest worktree returned 7 passed; full E2E is pending post-commit.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - Current status sync after PR 137

- Updated current status after PR #137 merge to main HEAD `d7586f6 Harden customer list reads`.
- This entry supersedes stale SEC-04 customer list pre-merge wording above: SEC-04 customer list hardening is merged into `main`.
- Accepted proof: focused customer E2E returned 7 passed, 0 failed, 0 unexpected skipped; full E2E returned passed=153, failed=0, skipped=0, did-not-run=0, exitCode=0; `scripts/clean-generated.ps1` ran and git status remained clean.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema/migration, job/payment state transition, deploy/secrets, `.local/secrets`, real customer data, `/customers` new work, or SEC-05 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-04 customer detail summary hardening

- Implemented bounded `GET /customers/:id/detail-summary` and updated the customer detail page to use it while preserving legacy `GET /customers/:id`.
- Jobs rows are capped at 50 while full aggregate metrics remain correct; unit capping is deferred to preserve the visible unit edit workflow, and locations are not capped.
- Focused user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/customers/customer-detail-summary-overfetch.spec.ts --workers=1` returned 3 passed, 0 failed.
- Full E2E is pending post-commit; do not claim PR merged yet.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging or pilot proof.
