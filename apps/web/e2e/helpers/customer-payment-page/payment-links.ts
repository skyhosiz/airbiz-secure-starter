// RTE: Staff payment-link API helper for customer payment page E2E.
// Boundary: test helper only.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import type { PublicPaymentLinkResponse } from './types';

export async function generatePublicPaymentToken(request: APIRequestContext, invoiceId: string) {
  const response = await request.post(`${getApiURL()}/invoices/${invoiceId}/public-payment-link`);
  expect(response.status()).toBe(201);
  const body = (await response.json()) as PublicPaymentLinkResponse;
  expect(body.token).toBeTruthy();

  return body.token;
}
