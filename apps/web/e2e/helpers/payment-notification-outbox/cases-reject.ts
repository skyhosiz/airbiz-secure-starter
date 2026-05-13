// RTE: Staff reject notification event and unpaid-state proof.
// Boundary: API test case only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { expectSanitizedEvent } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { findEvents, getInvoiceState } from './queries';

export async function requireStaffRejectEventAndUnpaidState(request: APIRequestContext) {
  const { ownerCredentials, rejectPayment } = getFixturesOrSkip();
  const identity = await authenticateApiRequest(request, ownerCredentials);
  const rejectResponse = await request.patch(`${getApiURL()}/invoices/${rejectPayment.invoiceId}/payments/${rejectPayment.paymentId}/reject`, {
    data: { rejectionReason: 'E2E notification outbox rejection proof' },
  });
  expect(rejectResponse.status()).toBe(200);

  const afterReject = await getInvoiceState(rejectPayment.invoiceId);
  expect(afterReject?.status).toBe('ISSUED');
  expect(afterReject?.payments[0]?.status).toBe('REJECTED');
  const rejectedEvents = await findEvents({
    branchId: rejectPayment.branchId,
    type: 'PAYMENT_REJECTED',
    entityType: 'PAYMENT',
    entityId: rejectPayment.paymentId,
  });
  expect(rejectedEvents).toHaveLength(1);
  expect(rejectedEvents[0].dedupeKey).toBe(`payment:${rejectPayment.paymentId}:rejected`);
  expect(rejectedEvents[0].createdByUserId).toBe(identity.id);
  expectSanitizedEvent(rejectedEvents[0]);
}
