# Current Project Status

Updated: 2026-04-27

## Current Checkpoint
- Latest verified checkpoint: Phase 6 first mobile pass has been applied with conservative responsive CSS for main operational pages.
- Previous checkpoint: UI foundation documentation now reflects the verified AirBiz light premium implementation status.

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
- Shared form controls now have clearer label hierarchy, soft white/blue input surfaces, stronger borders, focus/hover states, disabled states, helper text rhythm, and button spacing/readability.
- Shared form polish keeps existing JSX, component logic, props, endpoints, field names, submit behavior, routes, links, status values, masked phone output, API/data shape, backend, schema, and auth unchanged.
- `docs/ui/web-ui-foundation.md` now includes an implementation status section that marks foundation phases, AirBiz light premium progress, and Carrier reference boundaries.
- Phase 6 first mobile pass now improves small-screen spacing, page header stacking, table containment, form/button touch targets, text wrapping, and card/list readability for `/dashboard`, `/jobs`, `/customers`, and `/customers/[id]`.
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
- E2E suite was not run for this Phase 6 first mobile pass.

## Remaining Risks
- Smoke verified server-rendered HTML/content, sampled links, status text, masked phone marker, form markers, and table/card markers, not form submission behavior.
- Responsive screenshot coverage was limited to representative desktop/mobile checks, not every page and viewport.
- The system still has no real auth or authorization.
- Photo upload and view flows remain dev-only.

## Safest Next Step
- Continue visual polish in another small approved slice after proposal.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- `GET http://localhost:4000/customers` returned `StatusCode=200`.
- Smoke for `http://localhost:3000/dashboard`, `http://localhost:3000/jobs`, `http://localhost:3000/customers`, and `http://localhost:3000/customers/cmo1mp00u0000k5g8kiiu2iz8` returned `StatusCode=200`.
- Smoke confirmed forms, tables, cards, sampled links, status values, and masked phone marker still render.
- `git diff --check` exited with code 0.
- Playwright screenshot checks wrote non-zero files:
  - `C:\Users\Admin\AppData\Local\Temp\mobile-pass-jobs-desktop.png` length `330964`
  - `C:\Users\Admin\AppData\Local\Temp\mobile-pass-jobs-mobile.png` length `192676`
  - `C:\Users\Admin\AppData\Local\Temp\mobile-pass-customer-detail-mobile.png` length `352894`
