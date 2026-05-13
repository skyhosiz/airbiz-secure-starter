// RTE: Stale PaymentIntent expiry and regeneration proof.
// Boundary: API test case only; no product behavior.
import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { generatePaymentLink } from '../payment-fixtures';
import { expectNoUnsafePaymentIntentFields } from './assertions';
import { getCredentials, getFixturesOrSkip } from './fixtures';
import { expireActivePaymentIntentWindow, expirePublicPaymentToken, getInvoiceState, getPaymentIntents } from './queries';
import type { PublicInvoiceResponse, PublicPaymentLinkMetadata } from './types';

export async function requireStaleIntentExpiryAndRegeneration(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, getCredentials(credentials, 'OWNER'));
  const firstGenerated = await generatePaymentLink(request, apiURL, branchA.expiryInvoice.invoiceId, { requirePublicPath: true });
  const [initialIntent] = (await getPaymentIntents(branchA.expiryInvoice.invoiceId)).filter((intent) => intent.status === 'ACTIVE');
  expect(initialIntent).toBeTruthy();
  const initialReference = initialIntent!.reference;

  await expireActivePaymentIntentWindow(branchA.expiryInvoice.invoiceId);

  const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.expiryInvoice.invoiceId}/public-payment-link`);
  expect(metadataResponse.status()).toBe(200);
  const metadata = (await metadataResponse.json()) as PublicPaymentLinkMetadata;
  expect(metadata.token).toBeUndefined();
  expect(metadata.publicPaymentTokenHash).toBeUndefined();
  expect(metadata.paymentIntent?.status).toBe('EXPIRED');
  expect(metadata.paymentIntent?.reference).toBe(initialReference);
  expect(metadata.paymentIntent?.id).toBeUndefined();
  expect(metadata.paymentIntent?.branchId).toBeUndefined();
  expectNoUnsafePaymentIntentFields(metadata);
  expect(JSON.stringify(metadata).includes(firstGenerated.token)).toBeFalsy();

  const expiredIntents = await getPaymentIntents(branchA.expiryInvoice.invoiceId);
  const persistedExpiredIntent = expiredIntents.find((intent) => intent.reference === initialReference);
  expect(persistedExpiredIntent?.status).toBe('EXPIRED');
  expect(persistedExpiredIntent?.cancelledAt).toBeNull();
  expect(persistedExpiredIntent?.cancelledByUserId).toBeNull();

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicReadResponse = await publicContext.get(`${apiURL}/public/invoices/${firstGenerated.token}`);
    expect(publicReadResponse.status()).toBe(200);
    const publicInvoice = (await publicReadResponse.json()) as PublicInvoiceResponse;
    expect(publicInvoice.paymentIntent).toBeNull();
    expectNoUnsafePaymentIntentFields(publicInvoice);
  } finally {
    await publicContext.dispose();
  }

  const revokeExpiredResponse = await request.patch(`${apiURL}/invoices/${branchA.expiryInvoice.invoiceId}/public-payment-link/revoke`);
  expect(revokeExpiredResponse.status()).toBe(200);
  const afterExpiredRevoke = await getPaymentIntents(branchA.expiryInvoice.invoiceId);
  const stillExpiredIntent = afterExpiredRevoke.find((intent) => intent.reference === initialReference);
  expect(stillExpiredIntent?.status).toBe('EXPIRED');
  expect(stillExpiredIntent?.cancelledAt).toBeNull();

  const secondGenerated = await generatePaymentLink(request, apiURL, branchA.expiryInvoice.invoiceId, { requirePublicPath: true });
  const afterRegenerate = await getPaymentIntents(branchA.expiryInvoice.invoiceId);
  const activeAfterRegenerate = afterRegenerate.filter((intent) => intent.status === 'ACTIVE');
  expect(activeAfterRegenerate).toHaveLength(1);
  const regeneratedIntent = activeAfterRegenerate[0]!;
  expect(regeneratedIntent.reference).not.toBe(initialReference);
  expect(regeneratedIntent.expiresAt.toISOString()).toBe(secondGenerated.expiresAt);
  expect(afterRegenerate.some((intent) => intent.reference === initialReference && intent.status === 'EXPIRED')).toBeTruthy();

  const invoiceState = await getInvoiceState(branchA.expiryInvoice.invoiceId);
  expect(invoiceState?.status).toBe('ISSUED');

  await expirePublicPaymentToken(branchA.expiryInvoice.invoiceId);
  const expiredPublicContext = await playwrightRequest.newContext();
  try {
    const expiredPublicReadResponse = await expiredPublicContext.get(`${apiURL}/public/invoices/${secondGenerated.token}`);
    expect(expiredPublicReadResponse.status()).toBe(404);
  } finally {
    await expiredPublicContext.dispose();
  }
}
