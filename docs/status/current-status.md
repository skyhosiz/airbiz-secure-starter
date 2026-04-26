# Current Project Status

Updated: 2026-04-26

## Current Checkpoint
- Latest verified checkpoint: `/customers` customer list/table and embedded service-location summaries now use improved presentation-only hierarchy while preserving existing list behavior.
- Previous checkpoint: `/customers/[id]` customer detail relationship sections and customer jobs table now use the dashboard/jobs visual language while preserving existing detail behavior.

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
- `/customers` customer table rows now have clearer row rhythm, customer detail link hierarchy, masked phone scan styling, and embedded service-location summary styling.
- `/customers` keeps existing create customer form behavior, create service-location form behavior, `/customers/{id}` links, masked phone output, API/data shape, backend, schema, auth, props, endpoints, field names, and submit behavior.
- No degraded-state work was added.
- No API, schema, auth, backend, endpoint, or data-shape behavior was changed.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Auth, authorization, and session.
- Production-safe media flow and signed URLs.
- E2E suite was not run for this page-level UI slice.

## Remaining Risks
- `/customers` smoke verified server-rendered HTML/content and sampled links, not form submission behavior.
- Browser screenshot/manual check was not completed for this slice.
- The system still has no real auth or authorization.
- Photo upload and view flows remain dev-only.

## Safest Next Step
- Continue visual polish in another small approved slice after proposal.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- `Invoke-WebRequest -UseBasicParsing http://localhost:4000/customers` returned API `StatusCode=200` and `CustomerCount=5`.
- `Invoke-WebRequest -UseBasicParsing http://localhost:3000/customers` returned web `StatusCode=200`.
- Smoke confirmed summary metrics, create customer form markers, create service-location form markers, customer table, masked phone text, service-location summaries, and sampled `/customers/{id}` links in rendered HTML.
- `git diff --check` exited with code 0.
- Screenshot/manual browser check was not completed.
