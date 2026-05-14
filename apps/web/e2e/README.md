# Web E2E Layout

E2E specs are grouped by behavior domain. Keep new specs in the closest domain folder and import shared fixtures through `../helpers/...`.

## Domains

- `auth/`: MFA, reset-required, and session-security flows.
- `customers/`: customer pages, details, summaries, and customer API auth.
- `dashboard/`: dashboard auth, metrics, and navigation links.
- `invoices/`: invoice UI and invoice API auth flows.
- `jobs/`: job pages, job details, summaries, and jobs API auth.
- `payments/`: public payment links, payment intent, slip storage, outbox, and review queue flows.
- `reminders/`: reminder API auth and dry-run flows.
- `reports/`: reporting UI/API flows.
- `technicians/`: technician workflow, route auth, notes, photos, status, and summaries.
- `helpers/`: focused helper domains and shared E2E support only.

## Rules

- Keep specs as short behavior-flow shells.
- Put setup, cleanup, fixtures, auth, requests/actions, assertions, and cases in focused helper domains.
- Avoid flat helper sprawl and vague dumping-ground files.
- Do not change assertions or test semantics during path-only organization.
- Keep new files <=100 physical lines.
