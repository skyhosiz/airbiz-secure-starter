// RTE: Public PaymentIntent read safety proof.
// Boundary: API test case only; no product behavior.
import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { generatePaymentLink } from '../payment-fixtures';
import { expectNoUnsafePaymentIntentFields } from './assertions';
import { getCredentials, getFixturesOrSkip } from './fixtures';
import { getPaymentIntents } from './queries';
import type { PublicInvoiceResponse } from './types';

export async function requireSafePublicPaymentIntentRead(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'OWNER'));
  const generated = await generatePaymentLink(request, apiURL, branchA.uploadInvoice.invoiceId, { requirePublicPath: true });
  const [intent] = (await getPaymentIntents(branchA.uploadInvoice.invoiceId)).filter((candidate) => candidate.status === 'ACTIVE');
  expect(intent).toBeTruthy();

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicReadResponse = await publicContext.get(`${apiURL}/public/invoices/${generated.token}`);
    expect(publicReadResponse.status()).toBe(200);
    const publicInvoice = (await publicReadResponse.json()) as PublicInvoiceResponse;
    expect(publicInvoice.invoiceNumber).toBe(branchA.uploadInvoice.invoiceNumber);
    expect(publicInvoice.paymentStatus).toBe('AWAITING_PAYMENT');
    expect(publicInvoice.paymentIntent?.reference).toBe(intent.reference);
    expect(publicInvoice.paymentIntent?.expectedAmount).toBe('1070');
    expect(publicInvoice.paymentIntent?.currency).toBe('THB');
    expect(publicInvoice.paymentIntent?.id).toBeUndefined();
    expect(publicInvoice.paymentIntent?.branchId).toBeUndefined();
    expectNoUnsafePaymentIntentFields(publicInvoice);

    const publicGenerateResponse = await publicContext.post(`${apiURL}/invoices/${branchA.uploadInvoice.invoiceId}/public-payment-link`);
    expect(publicGenerateResponse.status()).toBe(401);

    const publicRevokeResponse = await publicContext.patch(`${apiURL}/invoices/${branchA.uploadInvoice.invoiceId}/public-payment-link/revoke`);
    expect(publicRevokeResponse.status()).toBe(401);
  } finally {
    await publicContext.dispose();
  }
}
