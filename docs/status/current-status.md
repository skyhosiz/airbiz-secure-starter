# Current Project Status

Last updated: 2026-04-22

## Current Checkpoint
- Latest commit before this docs cleanup: `5e90613cd6a17bd522d95b798edcf180352a096e` (`Refine jobs table pattern`).
- Web UI foundation Phase 1 is complete for the shared app shell and page container on `/dashboard`, `/jobs`, and `/customers`.
- Web UI foundation Phase 2 is complete for page header hierarchy on `/dashboard`, `/jobs`, and `/customers`.
- Web UI foundation Phase 3 is complete for shared summary cards on `/dashboard`, `/jobs`, and `/customers`.
- Web UI foundation Phase 4 first slice is complete for the `/jobs` operational table class pattern.
- Main customer/jobs/technician flows have local runtime evidence from previous completed work.
- Status history is split between the active work log and archive files:
  - `docs/status/work-log.md`
  - `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`

## Completed Work
- Dashboard read-only view from `GET /jobs`.
- Dashboard advanced metrics: `EN_ROUTE`, `COMPLETED`, `CANCELLED`.
- Dashboard sections for active jobs and unassigned jobs.
- Operational summaries for `/jobs`, `/customers`, `/customers/[id]`, and `/technician/jobs/[technicianId]`.
- Read-only navigation coverage for key job/customer/technician links.
- `/jobs/[id]` evidence summary and read-only relation coverage.
- Technician notes, status, photo upload, and photo view flows in local/dev-only form.
- Web UI foundation spec at `docs/ui/web-ui-foundation.md`.
- Web UI foundation implementation through Phase 4 first slice.
- Persistent status docs and lightweight documentation reference checker.
- Distributable pre-commit hook source and installer.

## Current Work
- No product/runtime implementation is currently in progress.
- Current docs maintenance task: normalize oversized non-agent docs and rotate the active work log.

## Not Done Yet
- Real auth / authorization / session.
- Production-safe signed URLs.
- S3-compatible production storage path.
- Production-safe photo flow.
- Photo delete.
- Persisted checklist.
- Signature, invoice, and payment features.
- CI/server-side enforcement for docs checker or pre-commit policy.
- Production deployment verification.

## Remaining Risks
- Photo upload/view is still dev-only and not production-safe.
- The system does not yet have real auth/authorization, so it is not ready for an untrusted production environment.
- Checklist behavior is still local-only and must not be presented as persisted.
- Pre-commit enforcement still depends on local hook installation per machine.

## Safest Next Step
- Continue Web UI foundation work only in small approved slices.
- The next Phase 4 candidate should be audited separately before implementation: `/customers` table pattern or `/technician/jobs/[technicianId]` card/list pattern.
- Do not touch backend/schema/auth/API unless separately approved.

## Latest Verification Snapshot
- Web UI foundation Phase 4 first slice verification from the latest completed implementation:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/jobs"` returned `StatusCode 200`.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/dashboard"` returned `StatusCode 200`.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/customers"` returned `StatusCode 200`.
  - `git diff --check` exited with code 0.
  - `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1` returned `Documentation references OK: checked 30 files.`
- Docs cleanup verification for this commit:
  - Whole dated sections were rotated without splitting a section.
  - Active `docs/status/work-log.md` keeps the template, the latest five whole dated sections for the current UI foundation checkpoint, and this cleanup entry.
  - Older whole dated sections are preserved in `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.
  - `docs/status/current-status.md` is now a concise current snapshot with links to active and archived history.
  - `git diff --check` exited with code 0.
  - `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1` returned `Documentation references OK: checked 31 files.`
