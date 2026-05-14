// RTE: Invoices API pending payment slip case.
// Boundary: slip submission remains pending verification only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { uniqueSuffix } from '../self-contained-fixtures';
import { getFixturesOrSkip, setupState } from './state';
import type { PaymentResponse } from './types';

export async function submitPendingPaymentSlip(request: APIRequestContext) {
  const apiURL = getApiURL();
  const { accountantCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, accountantCredentials);
  expect(setupState.primaryInvoiceId, 'primary invoice should be created before payment slip test').toBeTruthy();

  const slipObjectKey = `e2e/invoices/${uniqueSuffix()}/promptpay-slip.jpg`;
  const response = await request.post(`${apiURL}/invoices/${setupState.primaryInvoiceId}/payment-slips`, {
    data: {
      amount: 1070,
      method: 'PROMPTPAY',
      slipObjectKey,
      reference: `promptpay-${Date.now()}`,
    },
  });
  expect(response.status()).toBe(201);

  const payment = (await response.json()) as PaymentResponse;
  expect(payment.id).toBeTruthy();
  expect(payment.invoiceId).toBe(setupState.primaryInvoiceId);
  expect(payment.status).toBe('PENDING_VERIFICATION');
  expect(payment.method).toBe('PROMPTPAY');
  expect(payment.slipObjectKey).toBe(slipObjectKey);
  setupState.createdPaymentIds.push(payment.id);
  setupState.primaryPaymentId = payment.id;
}
