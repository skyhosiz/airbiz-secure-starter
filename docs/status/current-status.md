# Current Project Status

Updated: 2026-04-23

## Current Checkpoint
- Latest verified checkpoint before this slice: `c62b3db23c9309fbbfc49b6ff58304b36374a9c3` (`Add jobs form degraded state`).
- Web UI foundation Phase 5 next slice is implemented for `/jobs` degraded state when `GET /jobs` fails.
- Web UI foundation Phase 5 next slice is implemented for `/jobs/[id]` degraded state when `GET /jobs/:id` fails with a non-404 error.
- Web UI foundation Phase 5 next slice is implemented for `/technician/jobs/[technicianId]` degraded state when `GET /jobs/technician/:technicianId` fails with a non-404 error.
- Web UI foundation Phase 5 next slice is implemented for `/technician/jobs/[technicianId]/[jobId]` degraded state when `GET /jobs/technician/:technicianId/:jobId` fails with a non-404 error.

## Completed Work
- `/jobs` keeps the existing degraded state for `GET /jobs/form-options` only when jobs data loads successfully.
- `/jobs` now renders a single honest degraded-state card when `GET /jobs` fails.
- When `GET /jobs` fails, `/jobs` does not render summary metrics, the jobs table, or `CreateJobForm`.
- Raw backend error payloads are not exposed in the `/jobs` degraded UI.
- `/jobs/[id]` keeps `404 -> notFound()` unchanged.
- `/jobs/[id]` now renders a single honest degraded-state card when `GET /jobs/:id` fails with a non-404 error.
- When `GET /jobs/:id` fails with a non-404 error, `/jobs/[id]` does not render partial job detail content or evidence/read-only sections.
- `/technician/jobs/[technicianId]` keeps `404 -> notFound()` unchanged.
- `/technician/jobs/[technicianId]` now renders a single honest degraded-state card when `GET /jobs/technician/:technicianId` fails with a non-404 error.
- When `GET /jobs/technician/:technicianId` fails with a non-404 error, `/technician/jobs/[technicianId]` does not render summary metrics, the empty state, or technician job cards.
- `/technician/jobs/[technicianId]/[jobId]` keeps `404 -> notFound()` unchanged.
- `/technician/jobs/[technicianId]/[jobId]` now renders a single honest degraded-state card when `GET /jobs/technician/:technicianId/:jobId` fails with a non-404 error.
- When `GET /jobs/technician/:technicianId/:jobId` fails with a non-404 error, `/technician/jobs/[technicianId]/[jobId]` does not render detail content, status form, notes form, photo upload, photo list, or evidence/checklist sections.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Direct verification of the `/jobs` degraded path for `GET /jobs` failure.
- Direct verification of the `/jobs/[id]` degraded path for `GET /jobs/:id` non-404 failure.
- Direct verification of the `/technician/jobs/[technicianId]` degraded path for `GET /jobs/technician/:technicianId` non-404 failure.
- Direct verification of the `/technician/jobs/[technicianId]/[jobId]` degraded path for `GET /jobs/technician/:technicianId/:jobId` non-404 failure.
- Auth, authorization, and session.
- Production-safe media flow and signed URLs.

## Remaining Risks
- The `/jobs` degraded path for `GET /jobs` is implemented-only and has not been directly verified.
- The `/jobs/[id]` degraded path for `GET /jobs/:id` non-404 failure is implemented-only and has not been directly verified.
- The `/technician/jobs/[technicianId]` degraded path for `GET /jobs/technician/:technicianId` non-404 failure is implemented-only and has not been directly verified.
- The `/technician/jobs/[technicianId]/[jobId]` degraded path for `GET /jobs/technician/:technicianId/:jobId` non-404 failure is implemented-only and has not been directly verified.
- The system still has no real auth or authorization.
- Photo upload and view flows remain dev-only.

## Safest Next Step
- If any degraded path needs direct proof, agree on a clean way to simulate only the target `GET /jobs`, `GET /jobs/:id`, `GET /jobs/technician/:technicianId`, or `GET /jobs/technician/:technicianId/:jobId` failure without broadening scope.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/jobs"` returned `StatusCode 200` in the normal path.
- `Invoke-RestMethod "http://localhost:4000/jobs" | ConvertTo-Json -Depth 4` returned real job data.
- `Invoke-RestMethod "http://localhost:4000/jobs" | Select-Object -First 1` returned a real job id for detail-page smoke selection.
- `Invoke-WebRequest -UseBasicParsing ("http://localhost:3000/jobs/{0}" -f $job.id)` returned `StatusCode 200` in the normal detail path.
- `Invoke-RestMethod "http://localhost:4000/jobs" | Select-Object -First 1` returned a real technician id for technician-page smoke selection.
- `Invoke-WebRequest -UseBasicParsing ("http://localhost:3000/technician/jobs/{0}" -f $job.technicianId)` returned `StatusCode 200` in the normal technician list path.
- `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/technician/jobs/tech-test-001/cmo4wgljr0001k5mst49bzdbl"` returned `StatusCode 200` in the normal technician detail path.
- `git diff --check` exited with code 0.
- `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1` must be rerun after this status-doc update.
- The degraded path for `GET /jobs` is implemented-only and has not been directly verified.
- The degraded path for `GET /jobs/:id` is implemented-only and has not been directly verified.
- The degraded path for `GET /jobs/technician/:technicianId` is implemented-only and has not been directly verified.
- The degraded path for `GET /jobs/technician/:technicianId/:jobId` is implemented-only and has not been directly verified.
