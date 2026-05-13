// RTE: Verifies staff invoice payment-link controls for customer public payment links.
// Boundary: Staff UI proof only; does not add public slip viewing, auto-paid behavior, QR, OCR, LINE, or bank integrations.
import { test } from '@playwright/test';
import {
  cleanupStaffPaymentLinkControlsFixtures,
  createStaffPaymentLinkControlsFixtures,
  requireAuthorizedStaffCanGeneratePaymentLink,
  requireExpiredPaymentIntentStaffWording,
  requireMetadataReloadHidesPlaintextPaymentUrl,
  requirePublicAndDisallowedUsersCannotCallStaffApis,
  requireStaffCanRevokePaymentLink,
} from '../helpers/staff-payment-link-controls';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await createStaffPaymentLinkControlsFixtures();
});

test.afterAll(async () => {
  await cleanupStaffPaymentLinkControlsFixtures();
});

test('authorized staff can generate a customer payment link and open the public page without staff login', async ({ page, context, request }) => {
  await requireAuthorizedStaffCanGeneratePaymentLink({ page, context, request });
});

test('metadata reload does not reveal the plaintext tokenized payment URL', async ({ page, context, request }) => {
  await requireMetadataReloadHidesPlaintextPaymentUrl({ page, context, request });
});

test('expired payment intent shows expired staff wording without implying payment failure', async ({ page, context, request }) => {
  await requireExpiredPaymentIntentStaffWording({ page, context, request });
});

test('staff can revoke the payment link and the public page shows safe invalid state', async ({ page, context, request }) => {
  await requireStaffCanRevokePaymentLink({ page, context, request });
});

test('public and disallowed users cannot call staff payment-link APIs', async ({ request }) => {
  await requirePublicAndDisallowedUsersCannotCallStaffApis(request);
});
