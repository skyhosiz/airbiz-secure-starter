// RTE: Public slip upload notification event proof.
// Boundary: API test case only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { generatePaymentLink, uploadPublicPaymentSlip } from '../payment-fixtures';
import { expectSanitizedEvent } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { findEvents, getInvoiceState } from './queries';

export async function requirePublicSlipUploadSubmittedEvent(request: APIRequestContext) {
  const { ownerCredentials, publicUploadInvoice } = getFixturesOrSkip();

  await authenticateApiRequest(request, ownerCredentials);
  const paymentLink = await generatePaymentLink(request, getApiURL(), publicUploadInvoice.invoiceId);
  const publicUploadResponse = await uploadPublicPaymentSlip(request, getApiURL(), paymentLink.token, {
    fileName: 'payment-notification-outbox.png',
    paidAt: new Date().toISOString(),
  });
  expect(publicUploadResponse.status()).toBe(201);

  const invoiceState = await getInvoiceState(publicUploadInvoice.invoiceId);
  expect(invoiceState?.status).toBe('ISSUED');
  expect(invoiceState?.payments[0]?.status).toBe('PENDING_VERIFICATION');
  const paymentId = invoiceState?.payments[0]?.id;
  expect(paymentId).toBeTruthy();
  if (!paymentId) {
    throw new Error('payment id unavailable after public upload');
  }

  const submittedEvents = await findEvents({
    branchId: publicUploadInvoice.branchId,
    type: 'PAYMENT_SLIP_SUBMITTED',
    entityType: 'PAYMENT',
    entityId: paymentId,
  });
  expect(submittedEvents).toHaveLength(1);
  expect(submittedEvents[0].dedupeKey).toBe(`payment:${paymentId}:submitted`);
  expect(submittedEvents[0].createdByUserId).toBeNull();
  expectSanitizedEvent(submittedEvents[0]);
}
