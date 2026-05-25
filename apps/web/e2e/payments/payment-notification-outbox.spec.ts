// RTE: Verifies internal payment notification outbox events for payment lifecycle actions.
// Boundary: Internal event proof only; does not send LINE, call providers, add workers, expose public event APIs, or auto-verify payments.
import { test } from '@playwright/test';
import {
  cleanupPaymentNotificationOutboxFixtures,
  createPaymentNotificationOutboxFixtures,
  requireBranchScopedEventsAndNoPublicEndpoint,
  requirePublicSlipUploadSubmittedEvent,
  requireConcurrentReviewTransitionIsAtomic,
  requireStaffManualSlipSubmittedEvent,
  requireStaffPaymentLinkLifecycleEvents,
  requireStaffRejectEventAndUnpaidState,
  requireStaffVerifyEventAndPaidState,
} from '../helpers/payment-notification-outbox';

test.describe.configure({ mode: 'serial' });

test.beforeAll(createPaymentNotificationOutboxFixtures);
test.afterAll(cleanupPaymentNotificationOutboxFixtures);

test('staff payment link lifecycle creates internal outbox events without tokenized payloads', async ({ request }) => {
  await requireStaffPaymentLinkLifecycleEvents(request);
});

test('public slip upload creates PAYMENT_SLIP_SUBMITTED while payment remains pending verification', async ({ request }) => {
  await requirePublicSlipUploadSubmittedEvent(request);
});

test('staff manual slip submission creates sanitized PAYMENT_SLIP_SUBMITTED event', async ({ request }) => {
  await requireStaffManualSlipSubmittedEvent(request);
});

test('staff verify creates PAYMENT_VERIFIED and marks invoice paid only through verify path', async ({ request }) => {
  await requireStaffVerifyEventAndPaidState(request);
});

test('staff reject creates PAYMENT_REJECTED and leaves invoice unpaid', async ({ request }) => {
  await requireStaffRejectEventAndUnpaidState(request);
});

test('concurrent verify and reject allow exactly one review transition event', async ({ request }) => {
  await requireConcurrentReviewTransitionIsAtomic(request);
});

test('events stay branch-scoped and no public notification event endpoint exists', async () => {
  await requireBranchScopedEventsAndNoPublicEndpoint();
});
