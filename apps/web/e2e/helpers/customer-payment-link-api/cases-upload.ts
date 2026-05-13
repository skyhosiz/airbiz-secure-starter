import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { uploadPublicPaymentSlip } from '../payment-fixtures';
import { getFixturesOrSkip, getRoleCredentials } from './fixtures';
import { findLatestPayment } from './queries';
import { OVERSIZED_SLIP_BYTES } from './state';
import type { PublicPaymentLinkResponse, StaffInvoiceResponse } from './types';

export async function rejectPublicSlipMissingInvalidAndOversizedFiles(request: APIRequestContext) {
  const { branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getRoleCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchB.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(201);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;
  const publicContext = await playwrightRequest.newContext();

  try {
    const missingSlipResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, {
      omitSlip: true,
      reference: `public-slip-${Date.now()}`,
    });
    expect(missingSlipResponse.status()).toBe(400);
    const invalidMimeResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, {
      mimeType: 'text/plain',
      buffer: Buffer.from('not an image'),
      reference: `public-slip-${Date.now()}`,
    });
    expect(invalidMimeResponse.status()).toBe(400);
    const oversizedResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, {
      buffer: Buffer.alloc(OVERSIZED_SLIP_BYTES),
      reference: `public-slip-${Date.now()}`,
    });
    expect([400, 413]).toContain(oversizedResponse.status());
  } finally {
    await publicContext.dispose();
  }
}

export async function rejectPublicSlipBranchIdBody(request: APIRequestContext) {
  const { branchA, branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getRoleCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchB.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(201);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;
  const publicContext = await playwrightRequest.newContext();

  try {
    const uploadResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, {
      bodyBranchId: branchA.branchId,
      reference: `public-slip-${Date.now()}`,
    });
    expect(uploadResponse.status()).toBe(400);

    const payment = await findLatestPayment(branchB.invoiceId);
    expect(payment).toBeNull();

    const detailResponse = await request.get(`${apiURL}/invoices/${branchB.invoiceId}`);
    expect(detailResponse.status()).toBe(200);
    const staffInvoice = (await detailResponse.json()) as StaffInvoiceResponse;
    expect(staffInvoice.status).toBe('ISSUED');
  } finally {
    await publicContext.dispose();
  }
}
