# Work Log Archive 2026-06

## 2026-06-03 - Stale technician photo nosniff docs cleanup

- Cleared the stale upload-storage note that said technician photo `nosniff`
  was not confirmed.
- Files changed: `docs/pilot-upload-storage-gate.md`,
  `docs/status/current-status.md`, and `docs/status/work-log.md`.
- Result: protected technician/job photo responses are now documented as having
  local-only `X-Content-Type-Options: nosniff` proof, while upload-root
  persistence, paired backup/restore evidence, and real customer data remain
  operator-gated.
- Validation: `git diff --check` passed; `scripts/check-line-limit.ps1`
  passed report-only with `over-limit=68`; `scripts/check-context-budget.ps1`
  passed warning-only with `OK=524, WARN=3, HIGH WARN=0`;
  `scripts/auto-cleanup.ps1` passed report-only with no files modified.
- Not done: no source, tests, runtime, secrets/env access, audit, E2E, deploy,
  push, PR, or merge.
- Next step: commit exact docs files.

## 2026-06-04 - Notification events read-only UI

- Added Owner/Admin read-only web UI for protected notification event metadata, plus focused UI E2E coverage and exact safety allowlist paths.
- Files changed: `apps/web/app/notifications/events/*`, `apps/web/e2e/notifications/notification-events-ui.spec.ts`, `apps/web/e2e/helpers/notification-events-api-auth/safety.ts`, and `docs/status/work-log.md`.
- Evidence: static/type checks passed; user PowerShell proof showed UI focused E2E 4 passed and API focused E2E 5 passed with no skipped tests shown.
- Boundaries: no LINE sending, worker/scheduler, payment automation, NotificationEvent processing/status mutation, delivery-proof claim, payment-proof claim, deploy, secrets, or real customer data.
- Not done: full E2E was not run before commit; no current-status update, baseline sync, push, PR, merge, staging, pilot, or production readiness claim.
- Next step: commit the slice, then run full local E2E before any push/PR.

## 2026-06-04 - Pilot env preflight checklist

- Tightened the docs-only pilot env/CORS/cookie preflight checklist with label-only operator evidence fields, never-paste boundaries, localhost/placeholder proof warnings, and explicit pass/fail criteria.
- Files changed: `docs/pilot-secrets-env-gate.md`, `docs/pilot-rehearsal-prerequisite-audit.md`, `docs/status/current-status.md`, and `docs/status/work-log.md`.
- No runtime source, CORS/cookie/auth/env implementation, deploy/staging config, scripts, E2E, secrets/env value access, staging proof, pilot proof, production readiness claim, status-sync, baseline update, or real customer data use is included.
