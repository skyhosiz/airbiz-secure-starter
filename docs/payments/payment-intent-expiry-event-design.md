# Payment Intent Expiry Event Design

This note defines the deferred design boundary for future `PAYMENT_INTENT_EXPIRED` notification eventing.

## Purpose

`PAYMENT_INTENT_EXPIRED` is future internal notification/outbox metadata only. It is not delivery proof, not payment proof, and not authorization to mark an invoice `PAID`.

This design note does not add schema, enum values, producer code, workers, schedulers, retry logic, delivery processing, or LINE sending.

## Current State

- PaymentIntent expiry already exists as lifecycle behavior.
- `PAYMENT_INTENT_EXPIRED` is deferred and is not implemented in schema or code.
- Public slip upload is not linked to PaymentIntent yet.
- Public upload remains payment evidence only and stays `PENDING_VERIFICATION`.
- Invoice `PAID` still requires explicit staff verification.

## Future Event Semantics

The future event should mean an active PaymentIntent expired by server-side lifecycle rules. It should be branch-scoped, idempotent, dedupe-safe, and recorded only once per expired PaymentIntent.

The event should not be emitted for revoked or cancelled intents unless a future approved design explicitly adds that behavior.

## Future Dedupe Key

Future implementation may use a safe abstract dedupe key shape:

```text
payment-intent-expired:<branch-id>:<payment-intent-id>
```

The dedupe key must not include public tokens, payment URLs, LINE identifiers, customer raw evidence, provider credentials, secrets, or environment values.

## Future Payload Allowlist

Allowed future payload fields should be minimal internal metadata only:

- `branchId`
- `invoiceId`
- `paymentIntentId`
- status before and after expiry
- `expiresAt`
- event reason label

Forbidden payload fields:

- public token
- public payment URL
- LINE access token
- LINE user secret
- cookies or sessions
- credentials
- `DATABASE_URL` values
- object key
- storage path
- raw slip or customer evidence
- bank, gateway, or OCR output

## Hard Boundaries

- No auto-paid behavior.
- No auto-reconcile behavior.
- No bank API.
- No payment gateway.
- No OCR.
- No real LINE sending.
- No worker, scheduler, retry, backoff, or dead-letter behavior in this design slice.
- No NotificationEvent processing.
- No NotificationEvent status mutation beyond a future event creation design.
- No change to payment, invoice, or job state transitions.

## Future Implementation Gate

Future code implementation requires a separate schema/code design approval and must prove:

- focused PaymentIntent E2E coverage
- focused notification-outbox E2E coverage
- full E2E proof if source or E2E behavior changes
- explicit confirmation that invoice `PAID` remains staff-verify only

Until that gate is approved, `PAYMENT_INTENT_EXPIRED` remains documentation-only and deferred.
