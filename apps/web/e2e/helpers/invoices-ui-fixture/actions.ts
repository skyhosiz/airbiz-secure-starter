// RTE: API/browser actions for staff invoice UI payment review E2E.
// Boundary: test actions only; does not alter app auth or payment behavior.
import type { APIRequestContext, BrowserContext } from '@playwright/test';
import { addAuthSessionToBrowserContext, createAuthSession } from '../auth';
import { ONE_PIXEL_PNG } from '../payment-fixtures';
import { getInvoicesUiFixturesOrSkip } from './state';

export async function signInAsInvoiceUiAccountant(request: APIRequestContext, context: BrowserContext) {
  const { accountantCredentials } = getInvoicesUiFixturesOrSkip();
  const session = await createAuthSession(request, accountantCredentials);
  await addAuthSessionToBrowserContext(context, session);
}

export async function uploadInvoiceUiSlip(
  request: APIRequestContext,
  apiURL: string,
  invoiceId: string,
  options?: { mimeType?: string; buffer?: Buffer },
) {
  return request.post(`${apiURL}/invoices/${invoiceId}/payment-slips/upload`, {
    multipart: {
      amount: '1070',
      method: 'PROMPTPAY',
      reference: `promptpay-${Date.now()}`,
      slip: {
        name: `invoice-slip-${Date.now()}.${options?.mimeType === 'text/plain' ? 'txt' : 'png'}`,
        mimeType: options?.mimeType ?? 'image/png',
        buffer: options?.buffer ?? ONE_PIXEL_PNG,
      },
    },
  });
}
