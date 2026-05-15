# Airbiz Component Map

Status: proposed organization map for future UI slices. This does not create
runtime components or change existing pages.

## Organization Rules

- Use domain-based folders.
- Do not create flat file sprawl.
- Do not mix unrelated responsibilities in one file.
- Avoid dumping-ground files such as `utils.ts`, `helpers.ts`, `misc.ts`, or
  `common.ts` unless tiny and narrowly scoped.
- Keep new files at or below 100 physical lines.
- Use short `index.ts` facades when a domain folder grows multiple files.

## Proposed Shared UI

Future shared primitives should live under `apps/web/components/`:

- `ui/`: small primitive controls such as buttons, cards, inputs, and tabs.
- `layout/`: shell, page header, section frame, and responsive page regions.
- `status/`: badges and display rules for roles, job state, invoice state, and
  payment state.
- `forms/`: field groups, validation text, upload field shells, and action rows.
- `tables/`: scan-friendly table/list wrappers and responsive row patterns.
- `cards/`: reusable metric, summary, warning, and action cards.

Shared UI must not know product-specific mutation behavior unless the domain
requires it.

## Proposed Domain UI

Domain components should stay close to the workflow they support:

- `dashboard/`: operational cards, queues, and report entry sections.
- `customers/`: customer profile, location, aircon unit, and job-link sections.
- `jobs/`: dispatcher job sections, technician assignment, timeline, and notes.
- `invoices/`: invoice facts, invoice summary, payment instructions, and public
  link state display.
- `payment/`: staff-only payment review panels, slip evidence summary, verify
  and reject decision surfaces.
- `public-payment/`: public `/pay/[token]` page sections and upload evidence UI.

## Boundary Rules

- Public payment UI must remain separate from staff/admin operations UI.
- Payment review components should remain separate from invoice display
  components when practical.
- Status badge and payment-state display rules should be centralized in
  `status/` or `lib/status/`.
- Copy constants may move to `copy/` only when a page becomes large.
- Formatting helpers should be narrow and live under `lib/formatting/`.
- Design tokens should stay in `apps/web/styles/airbiz-design-tokens.css` until
  a later slice imports them deliberately.

## Future File Plan

```text
apps/web/components/
  ui/
  layout/
  status/
  forms/
  tables/
  cards/
  payment/
  invoices/
  jobs/
  customers/
  dashboard/
  public-payment/
apps/web/lib/
  status/
  formatting/
apps/web/styles/
  airbiz-design-tokens.css
```

## Review Checklist

- Can a future maintainer find design tokens quickly?
- Can staff/admin UI be located separately from public payment UI?
- Can payment status rules be found without searching page files?
- Can page sections be reused without importing business logic?
- Did the slice avoid dumping-ground files and unrelated refactors?
