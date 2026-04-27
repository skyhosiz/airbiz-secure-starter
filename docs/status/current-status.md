# Current Project Status

Updated: 2026-04-28

## Current Checkpoint
- Latest verified checkpoint: E2E summary metric specs are now correctly mapped to `.summary-grid .summary-card` and related corrupted Thai texts were fixed.
- Previous verified checkpoint: `apps/web/app/customers/[id]/page.tsx` was modularized into route orchestration, server fetch helper, route-local types, metrics, formatter, and presentation sections.

## Completed Work
- Fixed corrupted Thai string encodings in `customer-detail.metrics.ts` and `page.tsx` that were breaking the e2e summary metric selectors.
- `customer-detail-summary.spec.ts` relies on `hasText: metric.title` to locate the correct card, which now matches the correctly encoded application text.

## In Progress
- No active product implementation is currently in progress.

## Not Done
- Runtime smoke and E2E were not successfully rerun due to connection refused.
- Generated local artifact `apps/api/tsconfig.tsbuildinfo` remains untracked and must not be staged.

## Remaining Risks
- Browser interaction for create/edit aircon forms was not re-smoked after modularization.
- The system still has no real auth or authorization.

## Safest Next Step
- Verify that dev server starts and full E2E can successfully run against it.

## Latest Verification
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0 after Phase 1.
- `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0 after Target #4.
