import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { uploadPublicPaymentSlip } from '../payment-fixtures';
import { getFixturesOrSkip, getRoleCredentials } from './fixtures';
import { findLatestPayment } from './queries';
import type { PublicPaymentLinkResponse, StaffInvoiceResponse } from './types';

const PUBLIC_PAYMENT_READ_LIMIT_ATTEMPTS = 21;
const PUBLIC_PAYMENT_UPLOAD_LIMIT_ATTEMPTS = 6;

function expectSafeRateLimitBody(body: string, forbidden: string[]) {
  expect(body.toLowerCase()).toContain('too many requests');

  for (const marker of forbidden) {
    expect(body.includes(marker), `429 response must not leak ${marker}`).toBeFalsy();
  }
}

export async function requirePublicPaymentRoutesRateLimitedSafely(request: APIRequestContext) {
  const { branchA, branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, getRoleCredentials(credentials, 'OWNER'));

  const readLinkResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(readLinkResponse.status()).toBe(201);
  const readLink = (await readLinkResponse.json()) as PublicPaymentLinkResponse;

  let readRateLimitBody = '';
  for (let index = 0; index < PUBLIC_PAYMENT_READ_LIMIT_ATTEMPTS; index += 1) {
    const response = await request.get(`${apiURL}/public/invoices/${readLink.token}`);
    if (response.status() === 429) {
      readRateLimitBody = await response.text();
      break;
    }
    expect(response.status()).toBe(200);
  }
  expect(readRateLimitBody, 'public invoice read should eventually return 429').toBeTruthy();
  expectSafeRateLimitBody(readRateLimitBody, [readLink.token, branchA.invoiceId, branchA.branchId, 'PENDING_VERIFICATION']);

  await authenticateApiRequest(request, getRoleCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));
  const uploadLinkResponse = await request.post(`${apiURL}/invoices/${branchB.invoiceId}/public-payment-link`);
  expect(uploadLinkResponse.status()).toBe(201);
  const uploadLink = (await uploadLinkResponse.json()) as PublicPaymentLinkResponse;
  const publicContext = await playwrightRequest.newContext();

  try {
    for (let index = 0; index < PUBLIC_PAYMENT_UPLOAD_LIMIT_ATTEMPTS - 1; index += 1) {
      const response = await uploadPublicPaymentSlip(publicContext, apiURL, uploadLink.token, { omitSlip: true });
      expect(response.status()).toBe(400);
    }

    const limitedUpload = await uploadPublicPaymentSlip(publicContext, apiURL, uploadLink.token);
    expect(limitedUpload.status()).toBe(429);
    const uploadRateLimitBody = await limitedUpload.text();
    expectSafeRateLimitBody(uploadRateLimitBody, [uploadLink.token, branchB.invoiceId, branchB.branchId, 'PENDING_VERIFICATION']);
  } finally {
    await publicContext.dispose();
  }

  expect(await findLatestPayment(branchB.invoiceId)).toBeNull();
  const staffInvoiceResponse = await request.get(`${apiURL}/invoices/${branchB.invoiceId}`);
  expect(staffInvoiceResponse.status()).toBe(200);
  const staffInvoice = (await staffInvoiceResponse.json()) as StaffInvoiceResponse;
  expect(staffInvoice.status).toBe('ISSUED');
}
