# Current Project Status

Updated: 2026-04-27

## Current Checkpoint
- Latest verified checkpoint: duplicated web job date/status/aircon display helpers were migrated to the existing shared utilities.
- Previous verified checkpoint: E2E summary metric specs were updated to match the new summary card DOM/CSS structure after the frontend CSS/component modularization.

## Completed Work
- Dashboard, job detail, technician job list, technician job detail, dispatcher status form, and technician status form now use shared job utilities where applicable.
- Removed duplicated local `formatDate`, `formatAirconUnit`, `getStatusBadgeClass`, and `JOB_STATUSES` definitions from the migrated files.
- Kept `CreateJobFormFields` out of this sweep because its aircon fallback includes `unit.id`, which differs from the shared formatter fallback.
- No API, schema, route, payload, CSS, or form mutation behavior was intentionally changed.

## In Progress
- Target #4 customer detail modularization is approved as the next phase but has not been edited yet.

## Not Done
- Runtime smoke and E2E were not rerun for this utility migration.
- Generated local artifact `apps/api/tsconfig.tsbuildinfo` remains untracked and must not be staged.

## Remaining Risks
- The customer detail page still has local `formatDate` and `getStatusBadgeClass` until Target #4 is executed.
- The system still has no real auth or authorization.

## Safest Next Step
- Execute Target #4 by splitting `apps/web/app/customers/[id]/page.tsx` into focused customer-detail modules while preserving existing UI copy and route behavior.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
