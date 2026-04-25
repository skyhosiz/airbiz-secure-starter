# Current Project Status

Updated: 2026-04-26

## Current Checkpoint
- Latest verified checkpoint: `/customers/[id]` page-level UI now aligns with the web UI foundation shell/header/summary/table patterns.
- Previous verified checkpoint from chat evidence: `/technician/jobs/[technicianId]/[jobId]` normal-path detail route/content/form render smoke was fully verified after generated artifact cleanup and a clean working tree.

## Completed Work
- `/customers/[id]` now uses `AppShell` instead of its local `main.container` + `Nav` wrapper.
- `/customers/[id]` now uses the shared `page-header` pattern for the customer detail header and back link.
- `/customers/[id]` now uses `SummaryCards` for customer relation metrics.
- `/customers/[id]` customer jobs table now uses existing `jobs-table-card`, `jobs-table`, `jobs-table__header`, and `jobs-table__cell` classes instead of inline table layout styles.
- Existing customer detail content, form components, props, endpoints, field names, submit behavior, API/data shape, backend, schema, and auth behavior were not changed.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Auth, authorization, and session.
- Production-safe media flow and signed URLs.
- No degraded-state work was added in this slice.
- E2E suite was not run for this page-level UI slice.

## Remaining Risks
- `/customers/[id]` smoke verified server-rendered HTML/content and form presence, not browser interaction with the forms.
- The system still has no real auth or authorization.
- Photo upload and view flows remain dev-only.

## Safest Next Step
- Continue the web UI foundation rollout with another small page-level slice, likely `/technician/jobs/[technicianId]` shell/header/summary alignment, after approval.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
- PowerShell runtime smoke selected `CUSTOMER_ID=cmo1mp00u0000k5g8kiiu2iz8` from `GET http://localhost:4000/customers`.
- `GET http://localhost:4000/customers/cmo1mp00u0000k5g8kiiu2iz8` returned the matching detail id.
- `Invoke-WebRequest -UseBasicParsing http://localhost:3000/customers/cmo1mp00u0000k5g8kiiu2iz8` returned `PAGE_STATUS_CODE=200`.
- Smoke confirmed customer name, phone, service locations section, aircon units section, jobs section, create aircon unit form marker, and edit aircon unit bound unit id in the rendered HTML.
- `git diff --check` exited with code 0.
