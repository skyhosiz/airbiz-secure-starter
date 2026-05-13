// RTE: Rejected slip upload storage hardening E2E case.
// Boundary: test case helper only; no product behavior.
import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { generatePaymentLink, ONE_PIXEL_PNG, uploadPublicPaymentSlip } from '../payment-fixtures';
import { getFixturesOrSkip } from './fixtures';
import { getInvoicePaymentState, getPaymentCount } from './queries';
import { OVERSIZED_SLIP_BYTES, uploadStaffSlip } from './uploads';

export async function rejectSpoofedAndOversizedSlipEvidence(request: APIRequestContext) {
  const { ownerCredentials, rejectedInvoice } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, ownerCredentials);

  const initialPaymentCount = await getPaymentCount(rejectedInvoice.id);
  const spoofedStaffResponse = await uploadStaffSlip(request, apiURL, rejectedInvoice.id, {
    name: 'spoofed-staff-slip.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not a png image'),
  });
  expect(spoofedStaffResponse.status()).toBe(400);

  const { token } = await generatePaymentLink(request, apiURL, rejectedInvoice.id);
  const publicContext = await playwrightRequest.newContext();
  try {
    const spoofedPublicResponse = await uploadPublicPaymentSlip(publicContext, apiURL, token, {
      fileName: 'spoofed-public-slip.jpg',
      mimeType: 'image/jpeg',
      buffer: ONE_PIXEL_PNG,
    });
    expect(spoofedPublicResponse.status()).toBe(400);

    const oversizedResponse = await uploadPublicPaymentSlip(publicContext, apiURL, token, {
      fileName: 'oversized-slip.png',
      mimeType: 'image/png',
      buffer: Buffer.alloc(OVERSIZED_SLIP_BYTES),
    });
    expect([400, 413]).toContain(oversizedResponse.status());
  } finally {
    await publicContext.dispose();
  }

  const finalPaymentCount = await getPaymentCount(rejectedInvoice.id);
  expect(finalPaymentCount).toBe(initialPaymentCount);

  const invoiceState = await getInvoicePaymentState(rejectedInvoice.id);
  expect(invoiceState?.status).toBe('ISSUED');
}
