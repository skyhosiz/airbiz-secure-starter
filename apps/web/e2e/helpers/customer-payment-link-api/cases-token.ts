import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { uploadPublicPaymentSlip } from '../payment-fixtures';
import { getFixturesOrSkip, getRoleCredentials } from './fixtures';
import { expirePublicPaymentToken } from './queries';
import type { PublicPaymentLinkResponse } from './types';

export async function rejectInvalidExpiredAndRevokedTokens(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  const invalidResponse = await request.get(`${apiURL}/public/invoices/not-a-real-token`);
  expect(invalidResponse.status()).toBe(404);
  const invalidUploadResponse = await uploadPublicPaymentSlip(request, apiURL, 'not-a-real-token', {
    reference: `public-slip-${Date.now()}`,
  });
  expect(invalidUploadResponse.status()).toBe(404);

  await authenticateApiRequest(request, getRoleCredentials(credentials, 'ADMIN'));
  const expiredGenerateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  const expiredGenerated = (await expiredGenerateResponse.json()) as PublicPaymentLinkResponse;
  await expirePublicPaymentToken(branchA.invoiceId);

  const expiredResponse = await request.get(`${apiURL}/public/invoices/${expiredGenerated.token}`);
  expect(expiredResponse.status()).toBe(404);
  const expiredUploadResponse = await uploadPublicPaymentSlip(request, apiURL, expiredGenerated.token, {
    reference: `public-slip-${Date.now()}`,
  });
  expect(expiredUploadResponse.status()).toBe(404);

  const revokedGenerateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  const revokedGenerated = (await revokedGenerateResponse.json()) as PublicPaymentLinkResponse;
  const revokeResponse = await request.patch(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(200);

  const revokedResponse = await request.get(`${apiURL}/public/invoices/${revokedGenerated.token}`);
  expect(revokedResponse.status()).toBe(404);
  const revokedUploadResponse = await uploadPublicPaymentSlip(request, apiURL, revokedGenerated.token, {
    reference: `public-slip-${Date.now()}`,
  });
  expect(revokedUploadResponse.status()).toBe(404);
}
