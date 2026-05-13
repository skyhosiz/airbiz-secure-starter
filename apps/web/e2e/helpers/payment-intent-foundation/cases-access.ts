// RTE: Cross-branch PaymentIntent access rejection proof.
// Boundary: API test case only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { getCredentials, getFixturesOrSkip } from './fixtures';
import { getPaymentIntents } from './queries';

export async function rejectCrossBranchPaymentIntentAccess(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();
  const beforeIntents = await getPaymentIntents(branchA.linkInvoice.invoiceId);

  await authenticateApiRequest(request, getCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));

  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.linkInvoice.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(404);

  const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.linkInvoice.invoiceId}/public-payment-link`);
  expect(metadataResponse.status()).toBe(404);

  const revokeResponse = await request.patch(`${apiURL}/invoices/${branchA.linkInvoice.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(404);

  const afterIntents = await getPaymentIntents(branchA.linkInvoice.invoiceId);
  expect(afterIntents).toHaveLength(beforeIntents.length);
}
