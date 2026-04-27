# Current Project Status

Updated: 2026-04-27

## Current Checkpoint
- Latest verified checkpoint: `apps/web/app/customers/[id]/page.tsx` was modularized into route orchestration, server fetch helper, route-local types, metrics, formatter, and presentation sections.
- Previous verified checkpoint: duplicated web job date/status/aircon display helpers were migrated to the existing shared utilities.

## Completed Work
- Customer detail page now keeps server component orchestration in `page.tsx`.
- Customer detail server fetch moved into `customer-detail.api`.
- Customer detail route data shape moved into `customer-detail.types`.
- Customer detail summary metrics moved into `customer-detail.metrics`.
- Customer-specific service location area formatting moved into `customer-detail-formatters`.
- Customer info, service locations, aircon units, and jobs table rendering moved into focused presentation components.
- Customer jobs table now uses shared `formatDate` and `getStatusBadgeClass`.
- New Target #4 files include RTE headers.
- Existing customer detail route, API endpoint, child create/edit aircon forms, class names, links, table columns, and UI copy were not intentionally changed.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Runtime smoke and E2E were not rerun after Target #4.
- Generated local artifact `apps/api/tsconfig.tsbuildinfo` remains untracked and must not be staged.

## Remaining Risks
- Browser interaction for create/edit aircon forms was not re-smoked after modularization.
- The system still has no real auth or authorization.

## Safest Next Step
- Run focused customer E2E specs and then full E2E before closing the broader customer detail refactor.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0 after Phase 1.
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0 after Target #4.
