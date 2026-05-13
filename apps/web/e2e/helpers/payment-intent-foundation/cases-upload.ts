// RTE: Public upload pending-verification and staff verify proof.
// Boundary: API test case only; no product behavior.
import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { generatePaymentLink, ONE_PIXEL_PNG, uploadPublicPaymentSlip } from '../payment-fixtures';
import { getCredentials, getFixturesOrSkip } from './fixtures';
import { getInvoiceState } from './queries';
import type { PaymentStatus } from './types';

export async function requirePublicUploadPendingUntilStaffVerify(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'OWNER'));
  const generated = await generatePaymentLink(request, apiURL, branchA.uploadInvoice.invoiceId, { requirePublicPath: true });

  const publicContext = await playwrightRequest.newContext();
  try {
    const uploadResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, {
      fileName: 'payment-intent-slip.png',
      mimeType: 'image/png',
      buffer: ONE_PIXEL_PNG,
    });
    expect(uploadResponse.status()).toBe(201);
    const uploadBody = (await uploadResponse.json()) as { paymentStatus: PaymentStatus; paymentIntentId?: string };
    expect(uploadBody.paymentStatus).toBe('PENDING_VERIFICATION');
    expect(uploadBody.paymentIntentId).toBeUndefined();

    const pendingState = await getInvoiceState(branchA.uploadInvoice.invoiceId);
    expect(pendingState?.status).toBe('ISSUED');
    expect(pendingState?.payments[0].status).toBe('PENDING_VERIFICATION');

    const verifyResponse = await request.patch(`${apiURL}/invoices/${branchA.uploadInvoice.invoiceId}/payments/${pendingState!.payments[0].id}/verify`);
    expect(verifyResponse.status()).toBe(200);

    const paidState = await getInvoiceState(branchA.uploadInvoice.invoiceId);
    expect(paidState?.status).toBe('PAID');
    expect(paidState?.payments[0].status).toBe('VERIFIED');
  } finally {
    await publicContext.dispose();
  }
}
