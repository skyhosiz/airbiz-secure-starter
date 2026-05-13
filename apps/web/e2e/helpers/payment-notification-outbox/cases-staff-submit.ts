// RTE: Staff manual slip submission notification event proof.
// Boundary: API test case only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { expectSanitizedEvent } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { findEvents, getInvoiceState } from './queries';

export async function requireStaffManualSlipSubmittedEvent(request: APIRequestContext) {
  const { ownerCredentials, staffSubmitInvoice } = getFixturesOrSkip();
  const identity = await authenticateApiRequest(request, ownerCredentials);
  const response = await request.post(`${getApiURL()}/invoices/${staffSubmitInvoice.invoiceId}/payment-slips`, {
    data: {
      amount: 1070,
      method: 'PROMPTPAY',
      slipObjectKey: 'payment-slips/e2e-staff-manual-outbox.png',
      paidAt: new Date().toISOString(),
    },
  });
  expect(response.status()).toBe(201);

  const invoiceState = await getInvoiceState(staffSubmitInvoice.invoiceId);
  expect(invoiceState?.status).toBe('ISSUED');
  expect(invoiceState?.payments[0]?.status).toBe('PENDING_VERIFICATION');
  const paymentId = invoiceState?.payments[0]?.id;
  expect(paymentId).toBeTruthy();
  if (!paymentId) {
    throw new Error('payment id unavailable after staff submit');
  }

  const submittedEvents = await findEvents({
    branchId: staffSubmitInvoice.branchId,
    type: 'PAYMENT_SLIP_SUBMITTED',
    entityType: 'PAYMENT',
    entityId: paymentId,
  });
  expect(submittedEvents).toHaveLength(1);
  expect(submittedEvents[0].createdByUserId).toBe(identity.id);
  expectSanitizedEvent(submittedEvents[0]);
}
