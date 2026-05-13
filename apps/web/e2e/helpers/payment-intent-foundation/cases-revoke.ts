// RTE: PaymentIntent revoke cancellation proof.
// Boundary: API test case only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { generatePaymentLink } from '../payment-fixtures';
import { expectNoUnsafePaymentIntentFields } from './assertions';
import { getCredentials, getFixturesOrSkip } from './fixtures';
import { getInvoiceState, getPaymentIntents } from './queries';
import type { PublicPaymentLinkMetadata } from './types';

export async function requireRevokeCancelsIntentWithoutPayment(request: APIRequestContext) {
  const { branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));
  await generatePaymentLink(request, apiURL, branchB.linkInvoice.invoiceId, { requirePublicPath: true });

  const activeBeforeRevoke = (await getPaymentIntents(branchB.linkInvoice.invoiceId)).filter((intent) => intent.status === 'ACTIVE');
  expect(activeBeforeRevoke).toHaveLength(1);

  const revokeResponse = await request.patch(`${apiURL}/invoices/${branchB.linkInvoice.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(200);

  const metadataAfterRevokeResponse = await request.get(`${apiURL}/invoices/${branchB.linkInvoice.invoiceId}/public-payment-link`);
  expect(metadataAfterRevokeResponse.status()).toBe(200);
  const metadataAfterRevoke = (await metadataAfterRevokeResponse.json()) as PublicPaymentLinkMetadata;
  expect(metadataAfterRevoke.paymentIntent?.status).toBe('CANCELLED');
  expect(metadataAfterRevoke.paymentIntent?.id).toBeUndefined();
  expect(metadataAfterRevoke.paymentIntent?.branchId).toBeUndefined();
  expectNoUnsafePaymentIntentFields(metadataAfterRevoke);

  const intents = await getPaymentIntents(branchB.linkInvoice.invoiceId);
  expect(intents.some((intent) => intent.status === 'ACTIVE')).toBeFalsy();
  const cancelledIntent = intents.find((intent) => intent.status === 'CANCELLED');
  expect(cancelledIntent).toBeTruthy();
  expect(cancelledIntent!.cancelledAt).toBeTruthy();
  expect(cancelledIntent!.cancelledByUserId).toBeTruthy();

  const invoiceState = await getInvoiceState(branchB.linkInvoice.invoiceId);
  expect(invoiceState?.status).toBe('ISSUED');
}
