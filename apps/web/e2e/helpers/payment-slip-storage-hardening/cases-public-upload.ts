// RTE: Public slip upload storage hardening E2E case.
// Boundary: test case helper only; no product behavior.
import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { generatePaymentLink, ONE_PIXEL_PNG, uploadPublicPaymentSlip } from '../payment-fixtures';
import { expectOpaqueSlipObjectKey } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { getInvoicePaymentState } from './queries';

export async function requirePublicUploadRemainsPendingVerification(request: APIRequestContext) {
  const { ownerCredentials, publicInvoice } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, ownerCredentials);

  const { token } = await generatePaymentLink(request, apiURL, publicInvoice.id);
  const publicContext = await playwrightRequest.newContext();
  try {
    const uploadResponse = await uploadPublicPaymentSlip(publicContext, apiURL, token, {
      fileName: 'valid-public-slip.png',
      mimeType: 'image/png',
      buffer: ONE_PIXEL_PNG,
    });
    expect(uploadResponse.status()).toBe(201);
    const uploadBody = (await uploadResponse.json()) as Record<string, unknown>;
    expect(uploadBody.paymentStatus).toBe('PENDING_VERIFICATION');
    expect(uploadBody.slipObjectKey).toBeUndefined();
    expect(uploadBody.id).toBeUndefined();

    const invoiceState = await getInvoicePaymentState(publicInvoice.id);
    expect(invoiceState?.status).toBe('ISSUED');
    const payment = invoiceState?.payments[0];
    expect(payment?.status).toBe('PENDING_VERIFICATION');
    expect(payment?.slipObjectKey).toBeTruthy();
    expectOpaqueSlipObjectKey(payment!.slipObjectKey!, publicInvoice.id, 'valid-public-slip.png');

    const staffViewResponse = await publicContext.get(`${apiURL}/invoices/${publicInvoice.id}/payments/${payment!.id}/slip-file`);
    expect(staffViewResponse.status()).toBe(401);

    const publicSlipViewResponse = await publicContext.get(`${apiURL}/public/invoices/${token}/payments/${payment!.id}/slip-file`);
    expect(publicSlipViewResponse.status()).toBe(404);
  } finally {
    await publicContext.dispose();
  }
}
