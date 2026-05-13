// RTE: Staff payment-link notification event lifecycle proof.
// Boundary: API test case only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { generatePaymentLink } from '../payment-fixtures';
import { expectSanitizedEvent } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { findEvents } from './queries';

export async function requireStaffPaymentLinkLifecycleEvents(request: APIRequestContext) {
  const { ownerCredentials, linkInvoice } = getFixturesOrSkip();

  await authenticateApiRequest(request, ownerCredentials);
  await generatePaymentLink(request, getApiURL(), linkInvoice.invoiceId);
  const createdEvents = await findEvents({
    branchId: linkInvoice.branchId,
    type: 'PAYMENT_LINK_CREATED',
    entityType: 'INVOICE',
    entityId: linkInvoice.invoiceId,
  });
  expect(createdEvents).toHaveLength(1);
  expect(createdEvents[0].branchId).toBe(linkInvoice.branchId);
  expect(createdEvents[0].dedupeKey).toBeNull();
  expectSanitizedEvent(createdEvents[0]);

  const revokeResponse = await request.patch(`${getApiURL()}/invoices/${linkInvoice.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(200);
  const revokedEvents = await findEvents({
    branchId: linkInvoice.branchId,
    type: 'PAYMENT_LINK_REVOKED',
    entityType: 'INVOICE',
    entityId: linkInvoice.invoiceId,
  });
  expect(revokedEvents).toHaveLength(1);
  expect(revokedEvents[0].branchId).toBe(linkInvoice.branchId);
  expect(revokedEvents[0].dedupeKey).toBeNull();
  expectSanitizedEvent(revokedEvents[0]);
}
