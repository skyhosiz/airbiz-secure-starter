# Current Project Status

Updated: 2026-04-27

## Current Checkpoint
- Latest checkpoint: `/customers/[id]` relationship/detail readability has been tuned with customer-detail-only presentation classes after the light theme shift.
- Previous verified checkpoint: `/jobs` table/action readability has been tuned with jobs-page-only presentation classes after the light theme shift.

## Completed Work
- Global web styles now use an AirBiz light premium operational surface system with light gray/white/soft blue backgrounds, deep blue accent, subtle borders, radius, shadows, and focus/hover states.
- Summary cards and dashboard job cards now have clearer visual hierarchy and depth while keeping existing markup patterns.
- `/dashboard` status values now render inside presentation-only badge wrappers using the existing status text values.
- `/dashboard` keeps the existing `GET /jobs` data source, metrics, empty states, links, filters, routes, and section workflow.
- `/dashboard` active, unassigned, and recent job cards now use dashboard-only presentation classes for clearer job link treatment, tighter metadata rhythm, and subtle status/context grouping.
- `/jobs` table card now has stronger table depth, header/row hierarchy, row hover, cell spacing, secondary text rhythm, link readability, customer/service-location scanability, technician column readability, and update-status action spacing.
- `/jobs` status values now render inside presentation-only badge wrappers using the existing status text values.
- `/jobs` keeps the existing `GET /jobs` data source, metrics, create job form, update status form, links, routes, filters, and workflow behavior.
- `/customers/[id]` customer info block, service location list, aircon unit list, and customer jobs table now use polished read/detail presentation classes.
- `/customers/[id]` customer jobs status values now render inside presentation-only badge wrappers using the existing status text values.
- `/customers/[id]` keeps existing hierarchy, `notFound()` behavior, `CreateAirconUnitForm`, `EditAirconUnitForm`, links, routes, props, endpoints, field names, and submit behavior.
- `/customers` customer table rows now have clearer row rhythm, customer detail link hierarchy, masked phone scan styling, and embedded service-location summary styling.
- `/customers` keeps existing create customer form behavior, create service-location form behavior, `/customers/{id}` links, masked phone output, API/data shape, backend, schema, auth, props, endpoints, field names, and submit behavior.
- The shared CSS foundation keeps existing class names and behavior while updating page headers, cards, summary cards, tables, relationship lists, customer table details, technician job cards, status badges, buttons, and form controls to the light AirBiz visual direction.
- No degraded-state work was added.
- No API, schema, auth, backend, endpoint, or data-shape behavior was changed.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Auth, authorization, and session.
- Production-safe media flow and signed URLs.
- Runtime API preflight and web smoke for the `/customers/[id]` readability slice were blocked because local ports `4000` and `3000` were not accepting connections.
- E2E suite was not run for this `/customers/[id]` relationship/detail readability slice.

## Remaining Risks
- `/customers/[id]` static validation completed, but runtime content confirmation, screenshot/manual browser check, and form marker confirmation were not completed because local runtime was unavailable.
- Create/edit aircon form submission behavior was not tested.
- The system still has no real auth or authorization.
- Photo upload and view flows remain dev-only.

## Safest Next Step
- Continue visual polish in another small approved slice after proposal.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- `git diff --check` exited with code 0.
- Documentation references check exited with code 0: `Documentation references OK: checked 31 files.`
- `Test-NetConnection -ComputerName localhost -Port 4000` returned `TcpTestSucceeded: False`.
- `Test-NetConnection -ComputerName localhost -Port 3000` returned `TcpTestSucceeded: False`.
- API preflight `GET http://localhost:4000/customers`, smoke `http://localhost:3000/customers/{id}`, and screenshot/manual browser check were not completed because local runtime was unavailable.
