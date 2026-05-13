// RTE: Upload helpers for payment slip storage hardening E2E.
// Boundary: test request helpers only; no product behavior.
import type { APIRequestContext } from '@playwright/test';

export const OVERSIZED_SLIP_BYTES = 5 * 1024 * 1024 + 1;

export type SlipFile = {
  name: string;
  mimeType: string;
  buffer: Buffer;
};

export async function uploadStaffSlip(request: APIRequestContext, apiURL: string, invoiceId: string, file: SlipFile) {
  return request.post(`${apiURL}/invoices/${invoiceId}/payment-slips/upload`, {
    multipart: {
      amount: '1070',
      method: 'PROMPTPAY',
      slip: file,
    },
  });
}
