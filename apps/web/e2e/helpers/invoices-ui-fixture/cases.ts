// RTE: Test case bodies for staff invoice UI payment review E2E.
// Boundary: UI assertions only; does not alter invoice payment decision behavior.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext, createAuthSession, getApiURL } from '../auth';
import { ONE_PIXEL_PNG } from '../payment-fixtures';
import { signInAsInvoiceUiAccountant, uploadInvoiceUiSlip } from './actions';
import { createStoredInvoiceUiSlipPayment, findLatestInvoiceUiPayment } from './queries';
import { expectRejectedPaymentReviewOutcome, expectVerifiedPaymentReviewOutcome } from './review-outcome';
import { getInvoicesUiFixturesOrSkip, skipInvoicesUiIfSetupBlocked } from './state';
import { confirmInvoiceUiPayment } from './verify-confirmation';
type UiCaseContext = { page: Page; context: BrowserContext; request: APIRequestContext };
export async function invoicesRedirectUnauthenticatedUsersToLogin({ page }: { page: Page }) {
  skipInvoicesUiIfSetupBlocked();
  await page.goto('/invoices');
  await expect(page).toHaveURL(/\/login\?redirectTo=%2Finvoices$|\/login\?redirectTo=\/invoices$/);
}
export async function invoicesShowAccessDeniedForTechnicianUsers({ page, context, request }: UiCaseContext) {
  const { technicianCredentials } = getInvoicesUiFixturesOrSkip();
  await authenticateBrowserContext(request, context, technicianCredentials);
  await page.goto('/invoices');
  await expect(page).toHaveURL(/\/invoices$/);
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงใบแจ้งหนี้' })).toBeVisible();
}
export async function paymentSlipUploadRejectsUnauthenticatedAndTechnicianUsers({ context, request }: UiCaseContext) {
  const { primaryInvoice, technicianCredentials } = getInvoicesUiFixturesOrSkip();
  const apiURL = getApiURL();
  expect((await uploadInvoiceUiSlip(request, apiURL, primaryInvoice.invoiceId)).status()).toBe(401);
  await authenticateBrowserContext(request, context, technicianCredentials);
  expect((await uploadInvoiceUiSlip(request, apiURL, primaryInvoice.invoiceId)).status()).toBe(403);
}
export async function paymentSlipUploadRejectsInvalidMimeAndCrossBranchAccess({ request }: { request: APIRequestContext }) {
  const { accountantCredentials, primaryInvoice, otherBranchInvoice } = getInvoicesUiFixturesOrSkip();
  const apiURL = getApiURL();
  await createAuthSession(request, accountantCredentials);
  const invalidMimeResponse = await uploadInvoiceUiSlip(request, apiURL, primaryInvoice.invoiceId, { mimeType: 'text/plain', buffer: Buffer.from('not an image') });
  expect(invalidMimeResponse.status()).toBe(400);
  expect((await uploadInvoiceUiSlip(request, apiURL, otherBranchInvoice.invoiceId)).status()).toBe(404);
  const payment = await createStoredInvoiceUiSlipPayment(otherBranchInvoice.invoiceId, `payment-slips/${otherBranchInvoice.invoiceId}/branch-b-slip.png`);
  const response = await request.get(`${apiURL}/invoices/${otherBranchInvoice.invoiceId}/payments/${payment.id}/slip-file`);
  expect(response.status()).toBe(404);
}
async function uploadSlipFromInvoiceDetail(page: Page, method: 'PROMPTPAY' | 'TRANSFER', prefix: string) {
  await page.getByLabel('ยอดที่แจ้งชำระ').fill('1070');
  if (method === 'TRANSFER') await page.getByLabel('วิธีชำระเงิน').selectOption('TRANSFER');
  await page.getByTestId('invoice-slip-file-input').setInputFiles({ name: `${prefix}-slip-${Date.now()}.png`, mimeType: 'image/png', buffer: ONE_PIXEL_PNG });
  await page.getByLabel('เลขอ้างอิงหรือบันทึกของเจ้าหน้าที่').fill(`${prefix}-${Date.now()}`);
  await page.getByTestId('invoice-slip-submit').click();
  await expect(page.getByText('รอตรวจสอบโดยทีมงาน')).toBeVisible();
  await expect(page.getByRole('link', { name: 'เปิดสลิป' })).toBeVisible();
}
export async function accountantCanOpenInvoiceListAndDetail({ page, context, request }: UiCaseContext) {
  const { primaryInvoice } = getInvoicesUiFixturesOrSkip();
  await signInAsInvoiceUiAccountant(request, context);
  await page.goto('/invoices');
  await expect(page.getByRole('heading', { name: 'ใบแจ้งหนี้', exact: true })).toBeVisible();
  await expect(page.getByText(/ตารางแสดงใบแจ้งหนี้สูงสุด 50 รายการแรก/)).toBeVisible();
  await expect(page.getByText(primaryInvoice.invoiceNumber)).toBeVisible();
  await page.getByRole('link', { name: primaryInvoice.invoiceNumber }).click();
  await expect(page).toHaveURL(new RegExp(`/invoices/${primaryInvoice.invoiceId}$`));
  await expect(page.getByRole('heading', { name: primaryInvoice.invoiceNumber })).toBeVisible();
  await expect(page.getByText('Invoice summary')).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions')).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions').getByText('฿1,070.00')).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions').getByText(primaryInvoice.invoiceNumber)).toBeVisible();
  await expect(page.getByText('ชำระผ่าน PromptPay หรือโอนธนาคาร')).toBeVisible();
  await expect(page.getByText(/K PLUS, Krungthai NEXT, SCB EASY, Bangkok Bank/)).toBeVisible();
  await expect(page.getByText('ระบบนี้ยังไม่ตรวจสอบการชำระเงินอัตโนมัติ')).toBeVisible();
  await expect(page.getByText('ระบบนี้รับหลักฐานเพื่อรอตรวจสอบเท่านั้น')).toBeVisible();
}
export async function staffCanUploadSlipImageAndVerifyPayment({ page, context, request }: UiCaseContext) {
  const { primaryInvoice } = getInvoicesUiFixturesOrSkip();
  await signInAsInvoiceUiAccountant(request, context);
  await page.goto(`/invoices/${primaryInvoice.invoiceId}`);
  await uploadSlipFromInvoiceDetail(page, 'PROMPTPAY', 'promptpay');
  const payment = await findLatestInvoiceUiPayment(primaryInvoice.invoiceId);
  expect(payment, 'uploaded payment should exist').toBeTruthy();
  expect(payment?.status).toBe('PENDING_VERIFICATION');
  expect(payment?.slipObjectKey, 'stored slip key should be generated server-side').toMatch(/^payment-slips\/[a-f0-9]{24}\/[0-9a-f-]{36}-[a-f0-9]{16}\.png$/);
  expect(payment?.slipObjectKey).not.toContain(primaryInvoice.invoiceId);
  expect(payment?.slipObjectKey).not.toContain('data:');
  expect(payment?.slipObjectKey).not.toContain('promptpay-slip');
  const response = await request.get(`${getApiURL()}/invoices/${primaryInvoice.invoiceId}/payments/${payment!.id}/slip-file`);
  expect(response.ok(), 'protected slip file route should return the uploaded image').toBeTruthy();
  expect(response.headers()['content-type']).toContain('image/png');
  await confirmInvoiceUiPayment(page);
  await expectVerifiedPaymentReviewOutcome(page);
  await expect(page.getByTestId('thai-payment-instructions').getByText('ใบแจ้งหนี้นี้ชำระเงินแล้ว')).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions').getByText('หลังโอนแล้ว ให้ส่งหลักฐานสลิปให้ทีมงานตรวจสอบ')).toHaveCount(0);
}
export async function staffCanRejectPaymentWhileInvoiceRemainsIssued({ page, context, request }: UiCaseContext) {
  const { rejectInvoice } = getInvoicesUiFixturesOrSkip();
  await signInAsInvoiceUiAccountant(request, context);
  await page.goto(`/invoices/${rejectInvoice.invoiceId}`);
  await uploadSlipFromInvoiceDetail(page, 'TRANSFER', 'transfer');
  await page.getByLabel('เหตุผลที่ปฏิเสธ').fill('Slip amount does not match invoice');
  await page.getByTestId('invoice-payment-reject').click();
  await expectRejectedPaymentReviewOutcome(page, 'Slip amount does not match invoice');
}
