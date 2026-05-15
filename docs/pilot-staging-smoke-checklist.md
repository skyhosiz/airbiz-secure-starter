# Pilot Staging Smoke Checklist

Status: controlled pilot rehearsal checklist only. This does not approve real
customer data, production SaaS launch, or payment automation.

## Preflight

- Use only the approved private staging URL.
- Confirm HTTPS is active before entering any real-like data.
- Confirm staging Web/API/database/upload roots are separate from local/demo.
- Confirm required env names exist without printing values.
- Confirm secrets are stored outside git and outside screenshots.
- Confirm no real customer data is used unless pilot gates approve it.
- Confirm owner/admin knows the rollback, backup, and incident contacts.

## Login And RBAC

- OWNER or ADMIN can sign in and reach owner/admin areas.
- DISPATCHER can sign in and reach dispatcher workflow only.
- ACCOUNTANT or staff can reach invoice/payment review areas as intended.
- TECHNICIAN can reach technician workflow only.
- Wrong-role access must be denied or shown as access denied.
- Branch-scoped data must not leak across branches.

## Customer And Job

- Create or find a staging customer.
- Confirm service location is visible and linked to the customer.
- Create or manage a staging job for that customer/location.
- Assign or confirm the technician.
- Confirm technician job detail loads for the assigned technician.
- Do not mix seed/demo records with real pilot records.

## Invoice

- Create an invoice from the related job detail.
- Confirm invoice detail loads for allowed staff.
- Confirm customer, job, amount, and status are correct.
- Confirm Thai payment instructions are visible.
- Confirm disallowed roles cannot create or mutate invoices.

## Public Payment Link

- Generate a staging payment link only for the intended invoice.
- Open public `/pay/[token]` without relying on staff cookies.
- Confirm the public page shows customer-safe invoice data only.
- Confirm invalid, expired, or revoked tokens fail safely.
- Confirm the public page does not expose staff invoice data.

## Slip Upload

- Upload a valid staging slip image as evidence only.
- Confirm unsupported file types fail safely.
- Confirm upload does not mark the invoice `PAID`.
- Confirm payment state remains pending verification.
- Confirm protected staff slip viewing remains auth and scope guarded.

## Staff Review

- Open the invoice or pending payment review path as allowed staff.
- Compare slip evidence against a real-money record outside Airbiz.
- Verify only after real payment confirmation.
- Confirm verify marks the invoice `PAID`.
- Reject uncertain or wrong evidence with a reason.
- Confirm reject keeps the invoice unpaid or issued.

## Dashboard And Reports

- Confirm dashboard loads for the allowed role.
- Confirm reports/service jobs summary loads for the allowed role.
- Treat dashboard/report values as operational scan data only.
- Do not use dashboard/report values as payment proof.

## Backup, Storage, Incident

- Confirm Gate B backup/restore path is acknowledged.
- Confirm Gate D upload storage path is acknowledged.
- Confirm database backup plus upload backup are considered one recovery set.
- Confirm incident owner and channel are known before rehearsal.
- Confirm shallow `/health` is not treated as full dependency health.
- Confirm missing uploads, DB risk, or auth risk stops the rehearsal.

## Stop Conditions

- Stop if RBAC or branch scope is wrong.
- Stop if invoice/payment state changes unexpectedly.
- Stop if public token pages expose staff-only data.
- Stop if secrets, cookies, sessions, tokens, or raw evidence appear in logs.
- Stop if any smoke or E2E proof has skipped tests.
- Stop if backup/restore ownership is unclear.
- Stop if uploaded slip/photo files are missing after restore checks.
- Stop if the team cannot name the incident owner.

## Explicit Non-Goals

- No production readiness claim.
- No public signup or self-service SaaS onboarding.
- No real LINE sending or delivery proof.
- No OCR, payment gateway, bank API, auto-paid, or auto-reconcile.
- No Design.md/public launch implementation.
