# Pilot Operator Guide

Status: one-page guide for controlled pilot use only. Airbiz is not
production-ready SaaS and this guide does not enable public launch.

## Who Uses This

- OWNER/ADMIN: manage staff access, pilot decisions, incidents, and reviews.
- DISPATCHER: manage customers, jobs, assignments, and operational follow-up.
- TECHNICIAN: view assigned work, update job status, notes, and job evidence.
- ACCOUNTANT/staff: review invoices, payment links, slips, and payment state.

## Start Of Day

1. Use only the approved private pilot URL.
2. Sign in with the assigned account. Do not share accounts.
3. Confirm the user role and branch are correct before entering real data.
4. If login, role, or branch looks wrong, stop and escalate to owner/admin.

## Customer And Job Flow

1. Create or find the customer.
2. Confirm service location and aircon unit details before creating a job.
3. Create or update the job with the correct branch, technician, and status.
4. Technician updates should reflect the real field state only.
5. Do not use demo/test customer data for real pilot jobs.

## Invoice Flow

1. Create invoices from the related job detail when the job is ready.
2. Check customer, job, amount, and Thai payment instructions before sharing.
3. Use the staff invoice detail page as the internal source of truth.
4. Do not treat an issued invoice as paid until staff verification is complete.

## Payment Link And Slip Flow

1. Generate a customer payment link only for the intended invoice.
2. Share only the public `/pay/[token]` link with the customer.
3. The public page is token-only and must show customer-safe invoice data only.
4. Customer or staff may upload slip evidence.
5. Slip evidence creates manual review work; it does not prove money arrived.

## Staff Verify Or Reject

1. Open the protected slip view from the staff invoice/payment review flow.
2. Compare the slip against the real bank or PromptPay record outside Airbiz.
3. Click verify only after the real payment is confirmed.
4. Click reject with a clear reason when evidence is wrong or uncertain.
5. Uncertain cases must remain manual review first.

## Dashboard And Reports

- Use dashboard and reports for operational scanning, not accounting close.
- Treat dashboard/report numbers as support for review, not payment proof.
- If figures look wrong, stop and compare against source records before acting.

## Reminder Preview

- Reminder and notification behavior is dry-run only.
- NotificationEvent records are internal outbox/audit metadata only.
- Do not tell customers that Airbiz sent real LINE messages.
- Do not use product LINE messaging for system incidents.

## Incident Path

1. Stop the risky workflow first: auth, branch access, payment, upload, or DB.
2. Preserve logs and timestamps without copying secrets or private evidence.
3. Owner/admin records time, impact, action taken, and follow-up owner.
4. Payment incidents fail closed into manual review; do not mark invoices paid.
5. Upload incidents stop new evidence intake if storage integrity is uncertain.
6. Database incidents follow the backup/restore gate and never restore over live
   pilot data without approval.

## Do Not Do

- Do not enable public registration or public SaaS onboarding.
- Do not claim production readiness.
- Do not claim real LINE sending, delivery proof, OCR, gateway, bank API, or
  automatic payment verification.
- Do not put passwords, cookies, sessions, tokens, recovery codes, MFA secrets,
  database URLs, or raw customer evidence in chat, docs, screenshots, or logs.
- Do not bypass manual payment review.
- Do not mark invoices `PAID` unless staff verified the real payment.

## End Of Day

- Confirm unresolved payments remain pending or rejected with a reason.
- Confirm incidents and follow-up actions are recorded.
- Confirm backup/upload storage responsibilities are still owned by an operator.
- Keep pilot feedback separate from feature promises.
