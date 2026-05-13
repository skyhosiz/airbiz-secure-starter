import { expect, type APIRequestContext } from '@playwright/test';
import { expectNoUnsafePublicFields } from './assertions';
import type { PublicInvoiceResponse, StaffInvoiceResponse } from './types';

export async function assertPublicAndStaffPendingState(
  request: APIRequestContext,
  publicContext: APIRequestContext,
  apiURL: string,
  token: string,
  invoiceId: string,
  paymentId: string,
) {
  const publicInvoiceResponse = await publicContext.get(`${apiURL}/public/invoices/${token}`);
  expect(publicInvoiceResponse.status()).toBe(200);
  const publicInvoice = (await publicInvoiceResponse.json()) as PublicInvoiceResponse;
  expect(publicInvoice.paymentStatus).toBe('PENDING_VERIFICATION');
  expectNoUnsafePublicFields(publicInvoice);

  const detailResponse = await request.get(`${apiURL}/invoices/${invoiceId}`);
  expect(detailResponse.status()).toBe(200);
  const staffInvoice = (await detailResponse.json()) as StaffInvoiceResponse;
  expect(staffInvoice.status).toBe('ISSUED');
  expect(staffInvoice.payments.some((candidate) => candidate.id === paymentId && candidate.status === 'PENDING_VERIFICATION')).toBeTruthy();

  const unauthenticatedSlipViewResponse = await publicContext.get(`${apiURL}/invoices/${invoiceId}/payments/${paymentId}/slip-file`);
  expect(unauthenticatedSlipViewResponse.status()).toBe(401);

  const verifyResponse = await request.patch(`${apiURL}/invoices/${invoiceId}/payments/${paymentId}/verify`);
  expect(verifyResponse.status()).toBe(200);

  const paidDetailResponse = await request.get(`${apiURL}/invoices/${invoiceId}`);
  expect(paidDetailResponse.status()).toBe(200);
  const paidInvoice = (await paidDetailResponse.json()) as StaffInvoiceResponse;
  expect(paidInvoice.status).toBe('PAID');
  expect(paidInvoice.payments.some((candidate) => candidate.id === paymentId && candidate.status === 'VERIFIED')).toBeTruthy();
}
