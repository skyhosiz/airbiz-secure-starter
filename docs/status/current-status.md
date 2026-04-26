# Current Project Status

Updated: 2026-04-27

## Current Checkpoint
- Latest verified checkpoint: `apps/web/app/jobs/page.tsx` has been modularized into server page orchestration, server fetch helpers, metrics helpers, server presentation components, and shared job formatting/status utilities.
- Previous verified checkpoint: `apps/web/app/jobs/CreateJobForm.tsx` has been split into a small container, presentation fields, a stateful hook, a browser API helper, pure option helpers, and shared create-job types.

## Completed Work
- `/jobs` page now keeps server component orchestration in `page.tsx`.
- Jobs page server fetch helpers moved into `jobs-page.api`.
- Jobs page metrics derivation moved into `jobs-page.metrics`.
- Jobs page data shape moved into `jobs-page.types`.
- Jobs table rendering moved into `JobsTable`.
- Jobs unavailable, form-options unavailable, and empty jobs states moved into `JobsPageStates`.
- Shared `formatDate` and `formatAirconUnit` moved into `apps/web/app/shared/job-formatters.ts`.
- Shared `JOB_STATUSES` and `getStatusBadgeClass` moved into `apps/web/app/shared/job-status.ts`.
- New Target #3 files include RTE headers.
- `JobsTable`, `JobsPageStates`, server fetch helpers, metrics helpers, and shared utils do not use `'use client'`.
- Existing `/jobs` route, `GET /jobs`, `GET /jobs/form-options`, table column order, links, class names, status values, create-job form child, and update-status form child were not intentionally changed.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Update status interaction was not re-smoked.
- Create job submission was not re-smoked.
- E2E suite was not run for this frontend refactor.

## Remaining Risks
- Runtime smoke covered `/jobs` HTML/content render, not full browser interaction.
- Shared formatter/status utilities are now available but other pages have not yet been migrated to them.
- The system still has no real auth or authorization.

## Safest Next Step
- Audit E2E coverage for jobs list, create-job form markers, update-status controls, and route/content assertions before any further broad refactor.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- `git diff --check` exited with code 0.
- `GET http://localhost:3000/jobs` returned `StatusCode=200`.
- `/jobs` HTML smoke confirmed `input#jobServiceType` with default `cleaning` and `input#jobScheduledStart` still render.
