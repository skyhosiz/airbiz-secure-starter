# Work Log Archive 2026-05

## 2026-05-20 - Agent session handoff and PR hygiene guardrails

- Added `docs/agent/workflow/session-handoff-and-review.md` for start-of-session bootstrap, old-work discovery, session reset timing, handoff content, subagent boundaries, and independent review gates.
- Added `scripts/prepare-session-handoff.ps1` as a read-only local evidence scaffold; smoke test printed branch `main`, HEAD `b3ac8ca`, working tree status, diff stat, and recent commits.
- Routed the new workflow doc from `AGENTS.md` and `docs/agent/workflow-rules.md`.
- Tightened PR/merge hygiene docs for no placeholders, real validation output, no `codex` naming, explicit squash subjects, post-merge sync, and safe branch cleanup.
- Updated `docs/status/current-status.md` from stale baseline `2e9d256` to `b3ac8ca Add dashboard summary endpoint`.
- Added a scaffold warning to `scripts/prepare-pr-summary.ps1`.
- Independent review found both handoff and PR summary scaffolds under-reported untracked files; both scripts now print untracked files separately because `git diff --stat` omits them before staging.
- Independent re-review confirmed the two Medium untracked-file findings are closed and found no new regression in scope.
- Validation completed: `git diff --check` exit 0 with an LF-to-CRLF Git warning for `scripts/prepare-pr-summary.ps1`; `scripts/check-line-limit.ps1` report-only `over-limit=67`; `scripts/check-context-budget.ps1` report-only `OK=456, WARN=2, HIGH WARN=0`; `scripts/auto-cleanup.ps1` report-only; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0 with no output.
- Additional doc-reference check: `scripts/check-doc-references.ps1` was attempted but blocked by the local PowerShell/.NET runtime missing `[System.IO.Path]::GetRelativePath`; direct `Test-Path` checks for the new workflow doc and handoff script returned `True`.
- No product/API/UI behavior, auth/RBAC, branch scope, payment state transition, schema, dependency, E2E safety gate, PR, merge, push, or branch deletion changed.
- E2E was not attempted because this was a docs/script workflow guardrail slice with no runtime product behavior change.

## 2026-05-20 - E2E API wait stability

- Added a shared E2E API pathname matcher and updated MFA/technician E2E waits so tests no longer depend on exact absolute API URL strings.
- Added a focused exact-path E2E stability dirty-path allowlist and wired it into the shared safety gate, without adding broad directory allowlists.
- Focused E2E proof from user shell: 5 passed (5.9s), 0 failed, 0 skipped.
- Full local serial Playwright proof from user shell: 138 passed (1.2m), 0 failed, 0 skipped.
- Local static validation completed: `git diff --check` exit 0; `scripts/check-line-limit.ps1` report-only `over-limit=67`; `scripts/check-context-budget.ps1` report-only `OK=458, WARN=2, HIGH WARN=0`; `scripts/auto-cleanup.ps1` report-only; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0.
- No production API, DB/schema, auth/RBAC, branch-scope, payment transition, job transition, dependency, or real integration behavior changed. Default parallel-worker E2E was not claimed.

## 2026-05-20 - Current status sync to E2E API wait baseline

- Synced `docs/status/current-status.md` latest baseline to `461c7a5 Stabilize E2E API waits` and recorded PR #115 through PR #119 in the merged-work baseline list.
- This is docs-only status sync after side-work merges. No product/API/UI behavior, auth/RBAC, DB/schema, payment state transition, job state transition, dependency, deployment, or real integration behavior changed.
- Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-20 - Controlled pilot prerequisite audit artifact

- Added `docs/pilot-rehearsal-prerequisite-audit.md` as a docs-only checklist for controlled pilot rehearsal prerequisites 1-7 with current NOT READY / NEEDS OPERATOR CONFIRMATION status, existing source references, and operator evidence blanks.
- Updated `docs/status/current-status.md` to point the safest next step at the new prerequisite audit artifact.
- No runtime code, API, DB, schema, auth/RBAC, payment state transition, job state transition, deploy script, secrets handling, `.local/secrets`, E2E safety allowlist, official rehearsal, or real customer data changed.
- Official controlled pilot rehearsal remains NO-GO, local E2E proof remains local-only, and real customer data remains BLOCKED until all prerequisites are READY with operator/environment evidence.

## 2026-05-20 - Current status sync after PR 121

- Synced `docs/status/current-status.md` latest baseline to `1abd53c Add pilot rehearsal prerequisite audit` and recorded PR #121 in the merged-work baseline list.
- This is docs-only status sync. No runtime code, API, DB/schema, auth/RBAC, deploy script, secrets handling, payment/job state transition, E2E safety allowlist, official rehearsal, product/performance work, or real customer data changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, local proof remains local-only, and prerequisites 1-7 still require READY operator/environment evidence.

## 2026-05-20 - PERF-1 reports drilldown cap

- Added a server-side 50-row cap for `/reports/service-jobs-summary` drilldown rows while keeping summary totals as full aggregate counts for all matching jobs.
- Added UI copy that states the drilldown cap and preserves the existing empty-state path.
- Added focused E2E coverage for the capped drilldown case using local/dev fixture data only.
- Focused reports E2E proof from user shell: 7 passed (3.6s), 0 failed, 0 skipped.
- Agent-run focused E2E attempts are not counted as passed: the first run skipped 7 tests because dirty helper paths were not yet in the exact safety metadata; the later run skipped 7 tests because `database-url-missing` blocked the agent shell. Full local Playwright was not run for this slice.
- Reports E2E safety metadata was updated with exact touched helper paths only; no schema, auth/RBAC, payment transition, job transition, official rehearsal, or real customer data changed.

## 2026-05-20 - Current status sync after PR 123

- Synced `docs/status/current-status.md` latest baseline to `7506be8 Cap service jobs report drilldown` and recorded PR #123 as merged.
- Changed PERF-1 reports drilldown cap wording from working-tree/in-progress state to merged state.
- Preserved the safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, local proof remains local-only, full local Playwright was not run for this slice, and focused reports E2E proof from user shell remains 7 passed (3.6s), 0 failed, 0 skipped.
- This is docs-only status sync; no product/API/UI behavior, auth/RBAC, DB/schema, payment state transition, job state transition, dependency, deployment, real integration, E2E safety allowlist, or real customer data changed.
- Validation completed: `git diff --check` exit 0; `scripts/check-line-limit.ps1` report-only exit 0 with `over-limit=67`; `scripts/check-context-budget.ps1` report-only exit 0 with `OK=458, WARN=2, HIGH WARN=0`; `scripts/auto-cleanup.ps1` report-only exit 0 with no files modified; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0 with no output.
- Next step: review this docs-only diff before any commit, push, or PR; after this status-sync PR is merged, do not start another status-sync loop solely to chase the status-sync merge commit.

## 2026-05-21 - PERF-1 jobs bounded list summary

- Added `GET /jobs/list-summary` and updated `/jobs` to render capped list rows from that endpoint while keeping existing `/jobs` and `/jobs/form-options` contracts unchanged.
- Files changed: `apps/api/src/app.module.ts`, `apps/api/src/jobs/jobs-list-summary.controller.ts`, `apps/api/src/jobs/jobs-list-summary.service.ts`, `apps/web/app/jobs/jobs-page.api.ts`, `apps/web/app/jobs/jobs-page.metrics.ts`, `apps/web/app/jobs/jobs-page.types.ts`, `apps/web/app/jobs/page.tsx`, `apps/web/e2e/jobs/jobs-summary.spec.ts`, and this minimal work-log entry required by pre-commit.
- Result: aggregate metrics remain full-branch via count/groupBy/unassigned count, rendered jobs rows are capped server-side at 50, and auth/RBAC follows the existing jobs read guards/roles.
- Evidence: `git diff --check` exit 0; `scripts/check-line-limit.ps1` exit 0 report-only `over-limit=67`; `scripts/check-context-budget.ps1` exit 0 `OK=460, WARN=2, HIGH WARN=0`; `scripts/auto-cleanup.ps1` exit 0 report-only with no files modified; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0 with no output; `pnpm.cmd --dir apps/api run build` exit 0 with `nest build`; user-shell focused E2E `pnpm.cmd --filter web test:e2e -- e2e/jobs/jobs-summary.spec.ts --workers=1` returned 2 passed (2.5s).
- Merge result: PR #125 was squash merged into `main` as `98f301c Cap jobs page list summary`.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging or pilot proof.
- Not done: full E2E was not run and is not claimed; agent-shell focused E2E was blocked by missing auth env and is not counted as passed; no `/customers`, `/jobs/form-options` search/dependent loading, schema/migration, job/payment transition, deploy/secrets, or real customer data work was done.
- Next step: run read-only `/jobs/form-options` search/dependent loading discovery; do not start implementation or the next PERF-1 slice without approval.

## 2026-05-21 - PERF-1 jobs form-options dependent loading

- Implemented PERF-1 `/jobs/form-options` dependent loading with bounded endpoints `GET /jobs/form-options/bootstrap`, `GET /jobs/form-options/customers?query=...`, and `GET /jobs/form-options/customer-relations?customerId=...`.
- Updated `/jobs` so the page no longer SSR-fetches full `GET /jobs/form-options`; existing `GET /jobs/form-options` contract and `POST /jobs` server behavior remain unchanged.
- Files changed: reviewed 31 staged PERF-1 files plus this minimal work-log entry required by pre-commit.
- Preserved branch scope/auth/RBAC and did not include schema/migration, job/payment transition, deploy/secrets, real customer data, or `/customers` work.
- Focused user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/jobs/jobs-api-auth.spec.ts --workers=1` returned 9 passed.
- Full E2E is not yet accepted before commit because the dirty-worktree safety gate blocked the broader run.
- Next step: commit this reviewed PERF-1 slice, rerun static/build validation, then run full E2E from a clean worktree before push/PR.

## 2026-05-21 - Full E2E API readiness helper fix

- Fixed `scripts/full-e2e-local.ps1` API readiness preflight to use existing `GET /health` and to treat HTTP responses with status codes as reachable while keeping connection refused/timeouts unreachable.
- This is a scoped local E2E helper fix for the PERF-1 validation path, not a status-sync loop and not a product API behavior change.
- Full E2E has not passed yet; rerun `scripts/full-e2e-local.ps1 -Run` from a clean worktree before push/PR.

## 2026-05-21 - Generated test cleanup helper fix

- Fixed `scripts/clean-generated.ps1` so ignored/untracked `apps/web/test-results/.last-run.json` is removed when present instead of restored from git.
- User-shell full E2E Playwright proof for this branch passed before the cleanup fix: 142 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0.
- Remaining issue was post-E2E cleanup tooling only; this does not change PERF-1 feature behavior, product API/web code, tests, schema, auth/RBAC, branch scope, deploy/secrets, real customer data, or `/customers`.
