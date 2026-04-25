# Current Project Status

Updated: 2026-04-25

## Current Checkpoint
- Latest verified checkpoint before this slice: `c62b3db23c9309fbbfc49b6ff58304b36374a9c3` (`Add jobs form degraded state`).
- The four primary SSR degraded routes now map both non-OK HTTP responses and `fetch()` network failures into the existing degraded-state UI path.
- `/jobs` still keeps `/jobs/form-options` as implemented-only degraded behavior outside this slice.
- `404 -> notFound()` remains unchanged for `/jobs/[id]`, `/technician/jobs/[technicianId]`, and `/technician/jobs/[technicianId]/[jobId]`.
- `/technician/jobs/[technicianId]/[jobId]` now has a clearer page-level execution hierarchy without changing form behavior.

## Completed Work
- `/jobs` keeps the existing degraded state for `GET /jobs/form-options` only when jobs data loads successfully.
- `/jobs` now renders a single honest degraded-state card when `GET /jobs` fails.
- When `GET /jobs` fails, `/jobs` does not render summary metrics, the jobs table, or `CreateJobForm`.
- Raw backend error payloads are not exposed in the `/jobs` degraded UI.
- `/jobs` now maps primary SSR `fetch()` throw / unreachable API failures to the same degraded-state path instead of crashing the route.
- `/jobs/[id]` keeps `404 -> notFound()` unchanged.
- `/jobs/[id]` now renders a single honest degraded-state card when `GET /jobs/:id` fails with a non-404 error.
- When `GET /jobs/:id` fails with a non-404 error, `/jobs/[id]` does not render partial job detail content or evidence/read-only sections.
- `/jobs/[id]` now maps primary SSR `fetch()` throw / unreachable API failures to the same degraded-state path instead of crashing the route.
- `/technician/jobs/[technicianId]` keeps `404 -> notFound()` unchanged.
- `/technician/jobs/[technicianId]` now renders a single honest degraded-state card when `GET /jobs/technician/:technicianId` fails with a non-404 error.
- When `GET /jobs/technician/:technicianId` fails with a non-404 error, `/technician/jobs/[technicianId]` does not render summary metrics, the empty state, or technician job cards.
- `/technician/jobs/[technicianId]` now maps primary SSR `fetch()` throw / unreachable API failures to the same degraded-state path instead of crashing the route.
- `/technician/jobs/[technicianId]/[jobId]` keeps `404 -> notFound()` unchanged.
- `/technician/jobs/[technicianId]/[jobId]` now renders a single honest degraded-state card when `GET /jobs/technician/:technicianId/:jobId` fails with a non-404 error.
- When `GET /jobs/technician/:technicianId/:jobId` fails with a non-404 error, `/technician/jobs/[technicianId]/[jobId]` does not render detail content, status form, notes form, photo upload, photo list, or evidence/checklist sections.
- `/technician/jobs/[technicianId]/[jobId]` now maps primary SSR `fetch()` throw / unreachable API failures to the same degraded-state path instead of crashing the route.
- `/technician/jobs/[technicianId]/[jobId]` normal detail markup is ordered as job identity/status context, existing primary status action, notes, photo/evidence, and checklist/limitation notes.
- The technician status, notes, and photo upload client components were not changed.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Re-run normal-path web smoke for `/jobs`, `/jobs/[id]`, `/technician/jobs/[technicianId]`, and `/technician/jobs/[technicianId]/[jobId]` after this fetch-throw fix with the standard web runtime.
- Re-run normal-path web smoke for `/technician/jobs/[technicianId]/[jobId]` hierarchy with API and web runtimes both available.
- Auth, authorization, and session.
- Production-safe media flow and signed URLs.

## Remaining Risks
- This round did not re-run the normal-path technician job detail web smoke because API port `4000` was not running; real `GET /jobs` data selection was blocked.
- The system still has no real auth or authorization.
- Photo upload and view flows remain dev-only.

## Safest Next Step
- Start the standard API and web runtimes, then re-run the normal-path `/technician/jobs/[technicianId]/[jobId]` smoke with real technician/job ids from `GET /jobs`.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- `Test-NetConnection 127.0.0.1 -Port 3000` returned `TcpTestSucceeded = True`.
- `Test-NetConnection 127.0.0.1 -Port 4000` returned `TcpTestSucceeded = False`.
- `Invoke-RestMethod "http://localhost:4000/jobs"` failed with `Unable to connect to the remote server`, so valid technician/job id selection and normal-path smoke were not completed.
- `git diff --check` exited with code 0.
- `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1` returned `Documentation references OK: checked 31 files.` after this status-doc update.
