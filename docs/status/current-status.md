# Current Project Status

Updated: 2026-04-26

## Current Checkpoint
- Latest verified checkpoint: `/dashboard` active, unassigned, and recent job cards now have dashboard-only readability styling after the light theme shift.
- Previous checkpoint: shared web visual foundation has shifted from dark operational styling to an AirBiz light premium operational style through CSS-only changes.

## Completed Work
- Global web styles now use an AirBiz light premium operational surface system with light gray/white/soft blue backgrounds, deep blue accent, subtle borders, radius, shadows, and focus/hover states.
- Summary cards and dashboard job cards now have clearer visual hierarchy and depth while keeping existing markup patterns.
- `/dashboard` status values now render inside presentation-only badge wrappers using the existing status text values.
- `/dashboard` keeps the existing `GET /jobs` data source, metrics, empty states, links, filters, routes, and section workflow.
- `/dashboard` active, unassigned, and recent job cards now use dashboard-only presentation classes for clearer job link treatment, tighter metadata rhythm, and subtle status/context grouping.
- `/jobs` table card now has stronger table depth, header/row hierarchy, row hover, cell spacing, secondary text rhythm, and link readability.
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
- E2E suite was not run for this dashboard visual readability slice.

## Remaining Risks
- `/dashboard` smoke verified server-rendered HTML/content and sampled links, not form submission behavior.
- `/technician/jobs/tech-test-001` was spot-checked because dashboard job cards still compose with shared technician card classes.
- Browser screenshot check completed for `/dashboard`.
- The system still has no real auth or authorization.
- Photo upload and view flows remain dev-only.

## Safest Next Step
- Continue visual polish in another small approved slice after proposal.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- Smoke for `http://localhost:3000/dashboard` returned `StatusCode=200`.
- Spot-check for `http://localhost:3000/technician/jobs/tech-test-001` returned `StatusCode=200`.
- Smoke confirmed dashboard summary metrics, active/unassigned/recent sections, original status text values, sampled `/jobs/{id}` links, active sample links, and unassigned sample links.
- `git diff --check` exited with code 0.
- Playwright screenshot check for `http://localhost:3000/dashboard` wrote `C:\Users\Admin\AppData\Local\Temp\dashboard-card-readability.png` with non-zero length `385258`.
