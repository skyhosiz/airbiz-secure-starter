# Pilot Readiness Gate Audit

Updated: 2026-05-14

## Position

Airbiz is ready to prepare for controlled pilot use. It is not production-ready SaaS and should not be opened as public registration.

The next strategic phase is controlled pilot use, feedback collection, safety-gap closure, and then packaging as a setup/service offer for small Thai aircon service businesses.

## Ready For Controlled Pilot

- Auth, RBAC, branch scope, MFA, and reset-required flows have E2E coverage.
- Customer, job, technician, invoice, slip, and manual payment verification flows exist.
- Public `/pay/[token]` foundation exists with customer-safe invoice data and public slip upload by token.
- Staff protected slip viewing, verify, and reject paths exist.
- E2E specs are organized by domain folders and list 133 tests in 41 files.
- Last user-shell full Playwright proof: 133 passed.

## Needs Setup Before Real Data

- Database backup and restore drill.
- Persistent or backup-safe slip storage decision.
- Demo/seed data separation from real staff/customer data.
- Secrets/env safety through protected server or platform secret storage.
- Role and branch access verification on the chosen staging host.
- One-page operating guide for staff and owner/admin.
- Monitoring and incident path decision.
- Deployment topology, domain, TLS, cookie, CORS, and access restriction decision.

## Payment Safety Gates

- Slip = evidence only.
- PaymentIntent/reference = expected-payment metadata only.
- NotificationEvent = internal outbox/audit metadata only.
- Invoice becomes `PAID` only through explicit staff verification.
- Existing verify/reject controls remain the only payment decision paths.
- Uncertain cases stay manual review first.

## Dry-Run Only

- LINE reminder behavior remains dry-run.
- Notification outbox entries are metadata only.
- No delivery proof is implied by NotificationEvent records.
- Tests and pilot docs must not imply real LINE sending.

## Intentionally Not Implemented

- Public SaaS registration.
- Real outbound LINE sending.
- OCR slip verification.
- Bank API or payment gateway integration.
- PromptPay QR generation.
- Auto-paid, auto-reconcile, or auto-expire behavior.
- Receipt or tax invoice platform.
- Production object storage migration.

## Do Not Claim

- Do not claim production SaaS readiness.
- Do not claim automated payment verification.
- Do not claim bank-confirmed payment state.
- Do not claim LINE messages are sent.
- Do not claim public customer data can be used safely before the pilot gates are closed.

## Next Safest Product Phase

1. Decide controlled pilot deployment topology and access restriction.
2. Define backup/restore and persistent slip storage path.
3. Prepare one-page staff operating guide.
4. Run pilot with controlled accounts and non-public access.
5. Collect operational feedback before adding new features.
