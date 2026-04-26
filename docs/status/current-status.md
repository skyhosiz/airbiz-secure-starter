# Current Project Status

Updated: 2026-04-27

## Current Checkpoint
- Latest verified checkpoint: `apps/api/src/jobs/jobs.service.ts` has been modularized into a facade plus focused domain services while preserving the `JobsController` contract.
- Previous verified checkpoint: global web styles have been split into modular foundation/shared/feature CSS files with RTE headers and a single import entrypoint.

## Completed Work
- `JobsService` now acts as a facade that keeps the public methods used by `JobsController`.
- Job read queries and form option loading moved into `JobsReadService`.
- Job create/status write logic and relation consistency checks moved into `JobsWriteService`.
- Technician identity and assigned-job checks moved into `TechnicianAccessService`.
- Technician job list/detail/notes/status workflows moved into `TechnicianJobsService`.
- Local-dev job photo upload/file lookup logic moved into `JobPhotosService`.
- Photo constants/types and shared Prisma query shapes moved into focused files.
- New job service files include RTE headers.
- `AppModule` now registers the new focused job services as providers.
- `jobs.controller.ts`, route paths, DTOs, Prisma schema, endpoint contract, and payload shape were not intentionally changed.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Photo upload mutation was not re-smoked in this checkpoint.
- Photo file endpoint was not re-smoked in this checkpoint.
- Auth, authorization, and session.
- Production-safe media flow and signed URLs.
- E2E suite was not run for this backend refactor.

## Remaining Risks
- Photo upload/view flows remain dev-only.
- Runtime smoke covered core jobs and technician read/detail routes, not every mutation path.
- The system still has no real auth or authorization.

## Safest Next Step
- Start proposal-only frontend refactor audit for `apps/web/app/jobs/CreateJobForm.tsx`, then wait for approval before editing.

## Latest Verification
- `pnpm --filter api build` exited with code 0.
- `git diff --check` exited with code 0.
- `GET http://localhost:4000/jobs/technician/tech-test-001` returned technician jobs.
- `GET http://localhost:4000/jobs/technician/tech-test-001/cmnzwwkoz0002k5pwmzc3eotg` returned technician job detail with photos.
- `GET http://localhost:4000/jobs` returned jobs.
- `GET http://localhost:4000/jobs/cmo4wgljr0001k5mst49bzdbl` returned job detail with customer, service location, aircon unit, technician, and `_count.photos`.
