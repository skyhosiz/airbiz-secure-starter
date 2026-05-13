// RTE: Staff slip upload storage hardening E2E case.
// Boundary: test case helper only; no product behavior.
import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { MINIMAL_JPEG, MINIMAL_WEBP, ONE_PIXEL_PNG } from '../payment-fixtures';
import { expectOpaqueSlipObjectKey } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { getInvoicePaymentState } from './queries';
import { uploadStaffSlip } from './uploads';

export async function requireStaffUploadProtectedNosniffSlipView(request: APIRequestContext) {
  const { ownerCredentials, staffInvoice } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, ownerCredentials);

  const validFiles = [
    { name: 'valid-staff-slip.png', mimeType: 'image/png', buffer: ONE_PIXEL_PNG, expectedContentType: 'image/png' },
    { name: 'valid-staff-slip.jpg', mimeType: 'image/jpeg', buffer: MINIMAL_JPEG, expectedContentType: 'image/jpeg' },
    { name: 'valid-staff-slip.webp', mimeType: 'image/webp', buffer: MINIMAL_WEBP, expectedContentType: 'image/webp' },
  ];

  for (const file of validFiles) {
    const uploadResponse = await uploadStaffSlip(request, apiURL, staffInvoice.id, file);
    expect(uploadResponse.status()).toBe(201);
    const uploadBody = (await uploadResponse.json()) as Record<string, unknown>;
    expect(uploadBody.status).toBe('PENDING_VERIFICATION');
    expect(uploadBody.slipObjectKey).toBeUndefined();

    const invoiceState = await getInvoicePaymentState(staffInvoice.id);
    expect(invoiceState?.status).toBe('ISSUED');
    const payment = invoiceState?.payments[0];
    expect(payment?.status).toBe('PENDING_VERIFICATION');
    expect(payment?.slipObjectKey).toBeTruthy();
    expectOpaqueSlipObjectKey(payment!.slipObjectKey!, staffInvoice.id, file.name);

    const slipViewResponse = await request.get(`${apiURL}/invoices/${staffInvoice.id}/payments/${payment!.id}/slip-file`);
    expect(slipViewResponse.status()).toBe(200);
    expect(slipViewResponse.headers()['content-type']).toContain(file.expectedContentType);
    expect(slipViewResponse.headers()['cache-control']).toContain('no-store');
    expect(slipViewResponse.headers()['x-content-type-options']).toBe('nosniff');
    await expectUnauthenticatedStaffSlipViewRejected(apiURL, staffInvoice.id, payment!.id);
  }
}

async function expectUnauthenticatedStaffSlipViewRejected(apiURL: string, invoiceId: string, paymentId: string) {
  const publicContext = await playwrightRequest.newContext();
  try {
    const unauthenticatedViewResponse = await publicContext.get(`${apiURL}/invoices/${invoiceId}/payments/${paymentId}/slip-file`);
    expect(unauthenticatedViewResponse.status()).toBe(401);
  } finally {
    await publicContext.dispose();
  }
}
