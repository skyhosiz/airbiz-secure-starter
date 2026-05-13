// RTE: Staff payment-link PaymentIntent creation/refresh proof.
// Boundary: API test case only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { generatePaymentLink } from '../payment-fixtures';
import { expectNoUnsafePaymentIntentFields } from './assertions';
import { getCredentials, getFixturesOrSkip } from './fixtures';
import { getInvoiceState, getPaymentIntents } from './queries';
import type { PublicPaymentLinkMetadata } from './types';

export async function requireAuthorizedStaffPaymentIntentRecords(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  for (const role of ['OWNER', 'ADMIN', 'ACCOUNTANT'] as const) {
    await authenticateApiRequest(request, getCredentials(credentials, role));
    const generated = await generatePaymentLink(request, apiURL, branchA.linkInvoice.invoiceId, { requirePublicPath: true });
    const intents = await getPaymentIntents(branchA.linkInvoice.invoiceId);
    const activeIntents = intents.filter((intent) => intent.status === 'ACTIVE');
    expect(activeIntents).toHaveLength(1);
    expect(activeIntents[0].branchId).toBe(branchA.id);
    expect(activeIntents[0].invoiceId).toBe(branchA.linkInvoice.invoiceId);
    expect(activeIntents[0].expectedAmount.toString()).toBe('1070');
    expect(activeIntents[0].currency).toBe('THB');
    expect(activeIntents[0].reference).toMatch(/^PI-[0-9a-f-]{36}$/);
    expect(activeIntents[0].expiresAt.toISOString()).toBe(generated.expiresAt);

    const invoiceState = await getInvoiceState(branchA.linkInvoice.invoiceId);
    expect(invoiceState?.status).toBe('ISSUED');

    const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.linkInvoice.invoiceId}/public-payment-link`);
    expect(metadataResponse.status()).toBe(200);
    const metadata = (await metadataResponse.json()) as PublicPaymentLinkMetadata;
    expect(metadata.token).toBeUndefined();
    expect(metadata.publicPaymentTokenHash).toBeUndefined();
    expect(metadata.paymentIntent?.status).toBe('ACTIVE');
    expect(metadata.paymentIntent?.reference).toBe(activeIntents[0].reference);
    expect(metadata.paymentIntent?.expectedAmount).toBe('1070');
    expect(metadata.paymentIntent?.currency).toBe('THB');
    expect(metadata.paymentIntent?.id).toBeUndefined();
    expect(metadata.paymentIntent?.branchId).toBeUndefined();
    expectNoUnsafePaymentIntentFields(metadata);
    expect(JSON.stringify(metadata).includes(generated.token)).toBeFalsy();
  }
}
