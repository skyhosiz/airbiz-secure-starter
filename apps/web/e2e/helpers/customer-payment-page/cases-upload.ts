// RTE: Valid public slip upload case for customer payment page E2E.
// Boundary: public upload assertion helper only.
import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { ONE_PIXEL_PNG } from './constants';
import { getFixturesOrSkip } from './fixtures';
import { findLatestPayment } from './queries';
import type { StaffInvoiceResponse } from './types';

export async function requireCustomerSlipUploadPendingUntilStaffVerify(page: Page, request: APIRequestContext) {
  const { ownerCredentials, primaryInvoice } = getFixturesOrSkip();

  await page.goto(`/pay/${primaryInvoice.token}`);
  await page.getByTestId('public-slip-file-input').setInputFiles({ name: 'public-payment-slip.png', mimeType: 'image/png', buffer: ONE_PIXEL_PNG });
  await page.getByTestId('public-slip-submit').click();

  await expect(page.getByTestId('public-payment-evidence-note')).toContainText('สลิปที่อัปโหลดเป็นหลักฐานประกอบการตรวจสอบเท่านั้น');
  await expect(page.getByTestId('public-slip-success')).toContainText('รอตรวจสอบโดยทีมงาน');
  await expect(page.getByTestId('public-slip-success')).not.toContainText('ชำระแล้ว');

  const payment = await findLatestPayment(primaryInvoice.id);
  expect(payment, 'public page upload should create payment evidence').toBeTruthy();
  expect(payment!.status).toBe('PENDING_VERIFICATION');

  await authenticateApiRequest(request, ownerCredentials);
  const detailResponse = await request.get(`${getApiURL()}/invoices/${primaryInvoice.id}`);
  expect(detailResponse.status()).toBe(200);
  const staffInvoice = (await detailResponse.json()) as StaffInvoiceResponse;
  expect(staffInvoice.status).toBe('ISSUED');

  const verifyResponse = await request.patch(`${getApiURL()}/invoices/${primaryInvoice.id}/payments/${payment!.id}/verify`);
  expect(verifyResponse.status()).toBe(200);

  const paidDetailResponse = await request.get(`${getApiURL()}/invoices/${primaryInvoice.id}`);
  expect(paidDetailResponse.status()).toBe(200);
  const paidInvoice = (await paidDetailResponse.json()) as StaffInvoiceResponse;
  expect(paidInvoice.status).toBe('PAID');
}
