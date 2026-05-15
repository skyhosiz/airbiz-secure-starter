# Airbiz UI Direction

Status: original Airbiz design direction for future UI slices. This document
does not change product behavior, page layout, routes, or launch posture.

## Position

Airbiz should feel like a premium operations workspace for Thai aircon service
businesses. The UI should support daily staff work first: customer records,
service jobs, invoices, slip evidence, manual payment review, and branch-safe
reports.

Airbiz is a controlled pilot candidate, not production SaaS. Public launch,
payment automation, OCR, payment gateways, bank APIs, and real LINE sending are
outside this direction unless approved in separate gates.

## Visual Principles

- Calm blue-forward service tone without copying any reference brand.
- White and soft-tint surfaces with clear contrast and readable Thai text.
- Dense enough for repeated operations, but spaced enough to reduce mistakes.
- Cards group decisions; tables and lists support scanning.
- Primary actions are obvious; risky payment actions are guarded.
- Mobile views prioritize field use, technician flow, and public payment upload.
- Empty, loading, and error states must tell staff the next safe action.

## Anti-Copy And IP Notes

- Do not copy brand names, logos, product names, copy, images, assets, CSS,
  HTML, exact colors, spacing, shadows, layout, or component structure.
- Use only Airbiz wording, Airbiz data, Airbiz workflows, and Airbiz roles.
- The goal is premium operations quality, not visual similarity to any source.

## Page Direction

- Dashboard: operations command center with today queues, branch-safe metrics,
  payment review alerts, dry-run reminder status, and incident-safe summaries.
- Customers: profile-first panels for customer, service locations, aircon units,
  and related jobs without hiding branch context.
- Jobs: dispatcher and technician status clarity with timeline-like sections,
  assignment visibility, notes, evidence, and safe degraded states.
- Invoices: separate invoice facts, customer/job context, payment instructions,
  public link state, and manual review controls.
- Payment review: keep slip evidence, external money check, verify, and reject
  in a guarded staff-only area. Never imply automatic payment proof.
- Public `/pay/[token]`: customer-safe page with invoice summary, evidence
  upload, pending-verification language, and no staff/admin UI assumptions.
- Reports: operational scan cards and filters, not accounting close or payment
  proof.
- Technician flow: mobile-readable work detail, status update, notes, and photo
  evidence with clear ownership and access boundaries.

## Implementation Notes

- Start with tokens and documentation before page polish.
- Shared primitives, layout, domain components, and public payment UI must live
  in separate folders.
- Payment status display rules should be centralized and easy to find.
- Each UI slice must preserve auth, RBAC, branch scope, and manual review.
