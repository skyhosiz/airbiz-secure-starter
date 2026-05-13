// RTE: Verifies PaymentIntent foundation lifecycle through existing staff payment-link routes.
// Boundary: API/schema proof only; does not add bank gateways, webhooks, QR, OCR, auto-paid, matching, exception queues, or public slip viewing.
import { test } from '@playwright/test';
import {
  cleanupPaymentIntentFoundationFixtures,
  createPaymentIntentFoundationFixtures,
  rejectCrossBranchPaymentIntentAccess,
  requireAuthorizedStaffPaymentIntentRecords,
  requirePublicUploadPendingUntilStaffVerify,
  requireRevokeCancelsIntentWithoutPayment,
  requireSafePublicPaymentIntentRead,
  requireStaleIntentExpiryAndRegeneration,
} from '../helpers/payment-intent-foundation';

test.describe.configure({ mode: 'serial' });

test.beforeAll(createPaymentIntentFoundationFixtures);
test.afterAll(cleanupPaymentIntentFoundationFixtures);

test('authorized staff generate payment links and create or refresh active PaymentIntent records', async ({ request }) => {
  await requireAuthorizedStaffPaymentIntentRecords(request);
});

test('staff metadata lazily expires stale PaymentIntent and regenerate creates a fresh active intent', async ({ request }) => {
  await requireStaleIntentExpiryAndRegeneration(request);
});

test('cross-branch staff cannot create read or cancel another branch payment intent through payment-link routes', async ({ request }) => {
  await rejectCrossBranchPaymentIntentAccess(request);
});

test('public read exposes safe payment reference only and public clients cannot create intents directly', async ({ request }) => {
  await requireSafePublicPaymentIntentRead(request);
});

test('public upload remains pending verification and staff verification remains the path to PAID', async ({ request }) => {
  await requirePublicUploadPendingUntilStaffVerify(request);
});

test('revoke cancels active PaymentIntent without marking invoice paid', async ({ request }) => {
  await requireRevokeCancelsIntentWithoutPayment(request);
});
