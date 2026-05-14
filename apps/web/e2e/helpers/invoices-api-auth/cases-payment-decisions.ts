// RTE: Invoices API payment decision cases.
// Boundary: explicit staff verify/reject path behavior only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { uniqueSuffix } from '../self-contained-fixtures';
import { getFixturesOrSkip, setupState } from './state';
import type { InvoiceResponse, PaymentResponse } from './types';

export async function markPaymentVerifiedAndInvoicePaid(request: APIRequestContext) {
  const apiURL = getApiURL();
  const { accountantCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, accountantCredentials);
  expect(setupState.primaryInvoiceId, 'primary invoice should exist before verify test').toBeTruthy();
  expect(setupState.primaryPaymentId, 'primary payment should exist before verify test').toBeTruthy();

  const verifyResponse = await request.patch(
    `${apiURL}/invoices/${setupState.primaryInvoiceId}/payments/${setupState.primaryPaymentId}/verify`,
  );
  expect(verifyResponse.status()).toBe(200);

  const payment = (await verifyResponse.json()) as PaymentResponse;
  expect(payment.status).toBe('VERIFIED');

  const detailResponse = await request.get(`${apiURL}/invoices/${setupState.primaryInvoiceId}`);
  expect(detailResponse.status()).toBe(200);
  const invoice = (await detailResponse.json()) as InvoiceResponse;
  expect(invoice.status).toBe('PAID');
  expect(
    invoice.payments.some((candidate) => candidate.id === setupState.primaryPaymentId && candidate.status === 'VERIFIED'),
  ).toBeTruthy();
}

export async function rejectPaymentAndLeaveInvoiceIssued(request: APIRequestContext) {
  const apiURL = getApiURL();
  const { branchA, accountantCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, accountantCredentials);

  const invoiceResponse = await request.post(`${apiURL}/invoices`, {
    data: {
      jobId: branchA.rejectJobId,
      subtotal: 800,
      taxAmount: 56,
    },
  });
  expect(invoiceResponse.status()).toBe(201);
  const invoice = (await invoiceResponse.json()) as InvoiceResponse;
  setupState.createdInvoiceIds.push(invoice.id);

  const slipResponse = await request.post(`${apiURL}/invoices/${invoice.id}/payment-slips`, {
    data: {
      amount: 856,
      method: 'TRANSFER',
      slipObjectKey: `e2e/invoices/${uniqueSuffix()}/transfer-slip.jpg`,
      reference: `transfer-${Date.now()}`,
    },
  });
  expect(slipResponse.status()).toBe(201);
  const payment = (await slipResponse.json()) as PaymentResponse;
  setupState.createdPaymentIds.push(payment.id);
  expect(payment.status).toBe('PENDING_VERIFICATION');

  const rejectResponse = await request.patch(`${apiURL}/invoices/${invoice.id}/payments/${payment.id}/reject`, {
    data: { rejectionReason: 'Slip amount did not match invoice total' },
  });
  expect(rejectResponse.status()).toBe(200);
  const rejectedPayment = (await rejectResponse.json()) as PaymentResponse;
  expect(rejectedPayment.status).toBe('REJECTED');
  expect(rejectedPayment.rejectionReason).toBe('Slip amount did not match invoice total');

  const detailResponse = await request.get(`${apiURL}/invoices/${invoice.id}`);
  expect(detailResponse.status()).toBe(200);
  const invoiceDetail = (await detailResponse.json()) as InvoiceResponse;
  expect(invoiceDetail.status).toBe('ISSUED');
  expect(invoiceDetail.payments.some((candidate) => candidate.id === payment.id && candidate.status === 'REJECTED')).toBeTruthy();
}
