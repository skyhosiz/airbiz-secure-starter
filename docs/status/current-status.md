# Current Project Status

Updated: 2026-04-26

## Current Checkpoint
- Latest verified checkpoint: `/customers/[id]` customer detail relationship sections and customer jobs table now use the dashboard/jobs visual language while preserving existing detail behavior.
- Previous checkpoint: `/jobs` table/list presentation was polished in commit `d67512e8a4a48ae62b6b4c368723c64ad189ef51`.

## Completed Work
- Global web styles now use a more polished operational dark surface system with consistent borders, radius, shadow, spacing, and focus/hover states.
- Summary cards and dashboard job cards now have clearer visual hierarchy and depth while keeping existing markup patterns.
- `/dashboard` status values now render inside presentation-only badge wrappers using the existing status text values.
- `/dashboard` keeps the existing `GET /jobs` data source, metrics, empty states, links, filters, routes, and section workflow.
- `/jobs` table card now has stronger table depth, header/row hierarchy, row hover, cell spacing, secondary text rhythm, and link readability.
- `/jobs` status values now render inside presentation-only badge wrappers using the existing status text values.
- `/jobs` keeps the existing `GET /jobs` data source, metrics, create job form, update status form, links, routes, filters, and workflow behavior.
- `/customers/[id]` customer info block, service location list, aircon unit list, and customer jobs table now use polished read/detail presentation classes.
- `/customers/[id]` customer jobs status values now render inside presentation-only badge wrappers using the existing status text values.
- `/customers/[id]` keeps existing hierarchy, `notFound()` behavior, `CreateAirconUnitForm`, `EditAirconUnitForm`, links, routes, props, endpoints, field names, and submit behavior.
- No degraded-state work was added.
- No API, schema, auth, backend, endpoint, or data-shape behavior was changed.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Auth, authorization, and session.
- Production-safe media flow and signed URLs.
- E2E suite was not run for this page-level UI slice.

## Remaining Risks
- `/customers/[id]` smoke verified server-rendered HTML/content and sampled links, not create/edit aircon unit form interaction.
- Browser screenshot check was not completed for this slice because the Playwright screenshot escalation was blocked by the environment usage limit.
- The system still has no real auth or authorization.
- Photo upload and view flows remain dev-only.

## Safest Next Step
- Continue visual polish in another small approved slice after proposal, likely `/customers` list or another core page already using the UI foundation.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- PowerShell preflight read `CUSTOMERS_COUNT=5` from `GET http://localhost:4000/customers`.
- PowerShell preflight selected `CUSTOMER_ID=cmo1mp00u0000k5g8kiiu2iz8` from the real API and verified `GET http://localhost:4000/customers/cmo1mp00u0000k5g8kiiu2iz8`.
- `Invoke-WebRequest -UseBasicParsing http://localhost:3000/customers/cmo1mp00u0000k5g8kiiu2iz8` returned `PAGE_STATUS_CODE=200`.
- Smoke confirmed customer name, phone, service location, aircon unit identity, jobs section content, create/edit aircon unit form markers, sampled `/jobs/{id}` links, and original job status text values.
- `git diff --check` exited with code 0.
- Screenshot/manual browser check was attempted but not completed due to environment usage-limit rejection.
