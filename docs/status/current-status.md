# Current Project Status

Updated: 2026-04-27

## Current Checkpoint
- Latest verified checkpoint: `apps/web/app/jobs/CreateJobForm.tsx` has been split into a small container, presentation fields, a stateful hook, a browser API helper, pure option helpers, and shared create-job types.
- Previous verified checkpoint: `apps/api/src/jobs/jobs.service.ts` has been modularized into a facade plus focused domain services while preserving the `JobsController` contract.

## Completed Work
- `CreateJobForm` now keeps the existing `options` prop and acts as the create-job form container.
- Create-job field rendering moved into `CreateJobFormFields`.
- Create-job local state, submit flow, reset behavior, and `router.refresh()` moved into `useCreateJobForm`.
- `POST /jobs` browser mutation and response error parsing moved into `create-job-api`.
- Dependent option filtering and form-completion flags moved into pure helpers in `create-job-options`.
- Shared create-job types moved into `create-job.types`.
- `jobs/page.tsx` now imports `JobFormOptions` instead of defining a duplicate type.
- Success/error feedback remains in `CreateJobForm` to avoid unnecessary indirection.
- New create-job files include RTE headers.
- Existing form props, field ids, API endpoint, payload shape, default service type, reset behavior, and CSS class usage were not intentionally changed.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Create job form submission was not re-smoked.
- Browser interaction for customer/location/technician dependent selects was not tested.
- E2E suite was not run for this frontend refactor.

## Remaining Risks
- Runtime smoke covered `/jobs` HTML/content render, not full browser interaction.
- Submit behavior still depends on the existing `POST /jobs` API and runtime data.
- The system still has no real auth or authorization.

## Safest Next Step
- Start proposal-only frontend refactor audit for `apps/web/app/jobs/page.tsx`, then wait for approval before editing.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- `git diff --check` exited with code 0.
- `GET http://localhost:3000/jobs` returned `StatusCode=200`.
- `/jobs` HTML smoke confirmed `input#jobServiceType` with default `cleaning` and `input#jobScheduledStart` still render.
