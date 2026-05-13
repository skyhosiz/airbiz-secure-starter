// RTE: Staff verify notification event and paid-state proof.
// Boundary: API test case only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { expectSanitizedEvent } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { findEvents, getInvoiceState } from './queries';

export async function requireStaffVerifyEventAndPaidState(request: APIRequestContext) {
  const { ownerCredentials, verifyPayment } = getFixturesOrSkip();
  const identity = await authenticateApiRequest(request, ownerCredentials);
  const beforeVerify = await getInvoiceState(verifyPayment.invoiceId);
  expect(beforeVerify?.status).toBe('ISSUED');
  expect(beforeVerify?.payments[0]?.status).toBe('PENDING_VERIFICATION');

  const verifyResponse = await request.patch(`${getApiURL()}/invoices/${verifyPayment.invoiceId}/payments/${verifyPayment.paymentId}/verify`);
  expect(verifyResponse.status()).toBe(200);

  const afterVerify = await getInvoiceState(verifyPayment.invoiceId);
  expect(afterVerify?.status).toBe('PAID');
  expect(afterVerify?.payments[0]?.status).toBe('VERIFIED');
  const verifiedEvents = await findEvents({
    branchId: verifyPayment.branchId,
    type: 'PAYMENT_VERIFIED',
    entityType: 'PAYMENT',
    entityId: verifyPayment.paymentId,
  });
  expect(verifiedEvents).toHaveLength(1);
  expect(verifiedEvents[0].dedupeKey).toBe(`payment:${verifyPayment.paymentId}:verified`);
  expect(verifiedEvents[0].createdByUserId).toBe(identity.id);
  expectSanitizedEvent(verifiedEvents[0]);
}
