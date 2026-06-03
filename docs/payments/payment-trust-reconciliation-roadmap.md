# Payment Trust & Auto Reconciliation Roadmap

This document defines the future payment-trust roadmap for Airbiz Service OS. It is a design and risk model. Current implementation includes verification-only customer payment flow, Payment Intent metadata, staff pending review queue, and an internal payment notification outbox foundation. It does not implement bank integration, payment gateway integration, PromptPay QR generation, OCR, automatic verification, public slip viewing, real LINE sending, external provider calls, worker/scheduler processing, or public notification event APIs.

## Current State

The current Customer Payment Portal foundation supports a verification-only payment flow:

- Staff can generate, copy, and revoke customer payment links.
- Customers can open `/pay/[token]` without staff login.
- Customers can upload payment slip images by token.
- Payment slip evidence storage has been hardened with byte-signature validation, exclusive local file creation, more opaque new object keys, and protected staff slip view `nosniff` headers.
- Staff can view slip evidence through the protected staff route only.
- Public slip viewing does not exist.
- A public upload creates payment evidence as `PENDING_VERIFICATION`.
- Uploading a slip does not mark an invoice `PAID`.
- An invoice becomes `PAID` only after staff verification.

## Core Principle

Slip image is evidence only.

A slip image is not proof that money arrived. It can be wrong, duplicated, edited, reused, sent for the wrong invoice, sent for the wrong amount, or show a transfer that is not visible to the business account yet.

Future payment automation should treat a bank/payment-gateway-confirmed transaction as the source of truth. If the system is unsure, it must fail closed into manual review instead of marking an invoice `PAID`.

## Payment Intent

The Payment Intent foundation represents what Airbiz expects to receive before the customer pays. It is expected-payment metadata only. It is not proof that money arrived, not a bank/gateway confirmation, and not authorization to mark an invoice `PAID`.

Minimum future fields and concepts:

- Invoice id.
- Expected amount.
- Destination account.
- Expiry or valid payment time window.
- Unique reference.
- Future generated QR or payment request.
- Current status such as pending, expired, confirmed, failed, cancelled, or needs review.

The intent should not trust customer-provided invoice id, amount, destination account, or branch scope. It should be generated from server-side invoice/payment state.

Current foundation scope:

- Payment intents are created from the existing staff payment-link lifecycle.
- Staff link generation creates or refreshes an active intent for one invoice.
- Staff link revoke cancels the active intent for that invoice.
- Staff link lifecycle paths lazily mark stale active intents as expired.
- `EXPIRED` means the expected payment window expired; it is not proof that money arrived or did not arrive.
- Staff and customer UI may surface a safe payment reference as operational metadata only.
- A staff pending payment review queue helps staff find `PENDING_VERIFICATION` payment evidence and navigate to invoice detail for the existing manual review actions.
- A payment notification outbox foundation records internal durable events for future notification workers.
- Public invoice read may expose safe reference metadata only.
- Public slip upload is not linked to a payment intent yet.
- No matching or reconciliation exists yet.
- The pending review queue is not the future exception queue, not bank/gateway confirmation, and not auto-verification.

## Notification Outbox Foundation

The payment notification outbox foundation is internal audit/outbox metadata only. It is not proof that a message was delivered and not proof that money arrived.

Current foundation scope:

- Records internal payment lifecycle events for future notification workers.
- Covers slip submitted, payment verified, payment rejected, payment-link created, and payment-link revoked events.
- Stores sanitized structured payloads only.
- Does not store plaintext tokens, tokenized payment URLs, token hashes, slip object keys, raw paths, storage paths, provider credentials, bank secrets, cookies, sessions, or environment values.
- Does not send LINE messages.
- Does not call external providers.
- Does not add a worker or scheduler.
- Does not expose a public notification event API.
- Does not change payment state or mark invoices `PAID`.
- Staff verification remains required before `PAID`.
- `PAYMENT_INTENT_EXPIRED` eventing remains deferred because current expiry hygiene uses lazy update paths that need a separate duplicate-safe event design; see `docs/payments/payment-intent-expiry-event-design.md`.

## External Confirmation

A future External Confirmation should represent what the bank, gateway, or provider says actually happened.

Minimum future fields and concepts:

- Bank/gateway webhook.
- Provider transaction id.
- Paid amount.
- Paid time.
- Destination account.
- Provider status.
- Webhook signature/hash verification.
- Provider payload digest for audit without storing unnecessary sensitive payload data.
- Idempotency key or provider event id to avoid double-processing.

Webhook confirmation must be verified before it affects invoice state. Invalid signatures, replayed events, unknown provider transaction ids, and malformed payloads should be rejected or routed to review.

## Matching Engine

A future Matching Engine should compare expected payment intent data with confirmed provider transaction data.

Required matching rules:

- Amount match.
- Invoice/reference match.
- Destination account match.
- Time window match.
- Duplicate transaction detection.
- Duplicate slip detection.
- Already-paid invoice detection.

The matching engine should be conservative. Any missing, conflicting, or ambiguous signal should result in manual review instead of automatic `PAID`.

## Exception Queue

Uncertain or mismatched payments should enter an exception queue for staff review.

Cases to support:

- Customer paid but the system did not show it.
- Fake or spoofed slip.
- Duplicate slip.
- Wrong amount.
- Wrong account.
- Underpayment.
- Overpayment.
- Duplicate payment.
- Refund or manual adjustment.
- Customer dispute.

The exception queue should preserve enough context for staff to decide safely without exposing unnecessary private data.

## Audit / Dispute Trail

Payment trust requires an audit trail that can explain why the system or staff made a decision.

Future audit/dispute trail should include:

- Event timeline.
- Webhook payload digest.
- Staff actions.
- Customer communication log.
- Manual override reason.
- Refund/adjustment trail.
- Decision status and responsible user.

Manual overrides should require a reason. Staff decision logs should distinguish between evidence review, provider confirmation, exception handling, refund, and dispute resolution.

## Controlled Auto-Verification

No auto-paid behavior exists today.

Only a future explicitly approved flow may mark an invoice `PAID` automatically. That future flow must require confirmed transaction matching rules from a trusted bank/payment gateway source.

Controlled auto-verification should be limited to high-confidence cases where:

- The provider confirmation is authentic.
- The provider transaction id is unique.
- The amount matches.
- The reference/invoice intent matches.
- The destination account matches.
- The payment is inside the expected time window.
- The invoice is not already paid.
- No duplicate transaction or duplicate slip signal exists.

Uncertain cases must go to manual review. OCR or a customer-submitted slip alone must not mark an invoice `PAID`.

## Rollout Phases

Phase A: Documentation and risk model

- Define the payment trust model, failure modes, and non-goals.
- Keep existing verification-only flow unchanged.

Phase B: Payment intent data model

- Add server-owned payment intent records.
- Define expected amount, expiry, unique reference, currency, and status lifecycle.
- Keep it as expected-payment metadata only.
- Do not treat an intent as money received.

Phase C: Provider/gateway discovery

- Compare bank/gateway options.
- Review webhook capability, signature verification, settlement behavior, fees, support, and operational failure modes.

Phase D: Webhook confirmation foundation

- Add verified webhook ingestion.
- Add idempotency and provider event audit.
- Reject invalid signatures and route ambiguous events to review.

Phase E: Reconciliation and exception queue

- Implement conservative matching rules.
- Add exception states for mismatch, duplicate, wrong amount/account, underpayment, overpayment, refund/manual adjustment, and dispute cases.

Phase F: Controlled auto-verification for high-confidence cases only

- Allow auto-`PAID` only for explicitly approved, confirmed, high-confidence matches.
- Keep manual review as the default fallback.
- Monitor failure rates and review decisions before broader rollout.

## Current Explicit Non-Goals

- No auto-paid behavior.
- No OCR.
- No bank/payment gateway implementation.
- No PromptPay QR generation.
- No public slip viewing.
- No LINE sending.
- No external provider calls.
- No notification worker or scheduler.
- No public notification event API.
- No change to the current invariant: payment slip is evidence only, and invoice `PAID` requires staff verification.
