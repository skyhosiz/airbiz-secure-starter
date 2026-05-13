// RTE: Verifies staff invoice UI auth and manual payment review from focused local/dev fixtures.
// Boundary: UI proof only; does not test bank integrations, OCR, public payment links, or tax invoice behavior.
import { expect, test } from '@playwright/test';
import { authenticateBrowserContext, createAuthSession, getApiURL } from '../helpers/auth';
import {
  cleanupInvoicesUiFixtures,
  createStoredInvoiceUiSlipPayment,
  findLatestInvoiceUiPayment,
  getInvoicesUiFixturesOrSkip,
  setupInvoicesUiFixtures,
  signInAsInvoiceUiAccountant,
  skipInvoicesUiIfSetupBlocked,
  uploadInvoiceUiSlip,
} from '../helpers/invoices-ui-fixtures';
import { ONE_PIXEL_PNG } from '../helpers/payment-fixtures';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await setupInvoicesUiFixtures();
});

test.afterAll(async () => {
  await cleanupInvoicesUiFixtures();
});

test('invoices redirects unauthenticated users to login', async ({ page }) => {
  skipInvoicesUiIfSetupBlocked();

  await page.goto('/invoices');

  await expect(page).toHaveURL(/\/login\?redirectTo=%2Finvoices$|\/login\?redirectTo=\/invoices$/);
});

test('invoices shows access denied for technician users', async ({ context, page, request }) => {
  const { technicianCredentials } = getInvoicesUiFixturesOrSkip();
  await authenticateBrowserContext(request, context, technicianCredentials);

  await page.goto('/invoices');

  await expect(page).toHaveURL(/\/invoices$/);
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงใบแจ้งหนี้' })).toBeVisible();
});

test('payment slip upload rejects unauthenticated and technician users', async ({ context, request }) => {
  const { primaryInvoice, technicianCredentials } = getInvoicesUiFixturesOrSkip();
  const apiURL = getApiURL();

  const unauthenticatedResponse = await uploadInvoiceUiSlip(request, apiURL, primaryInvoice.invoiceId);
  expect(unauthenticatedResponse.status()).toBe(401);

  await authenticateBrowserContext(request, context, technicianCredentials);
  const technicianResponse = await uploadInvoiceUiSlip(request, apiURL, primaryInvoice.invoiceId);
  expect(technicianResponse.status()).toBe(403);
});

test('payment slip upload rejects invalid MIME and cross-branch access', async ({ request }) => {
  const { accountantCredentials, primaryInvoice, otherBranchInvoice } = getInvoicesUiFixturesOrSkip();
  const apiURL = getApiURL();
  await createAuthSession(request, accountantCredentials);

  const invalidMimeResponse = await uploadInvoiceUiSlip(request, apiURL, primaryInvoice.invoiceId, {
    mimeType: 'text/plain',
    buffer: Buffer.from('not an image'),
  });
  expect(invalidMimeResponse.status()).toBe(400);

  const crossBranchUploadResponse = await uploadInvoiceUiSlip(request, apiURL, otherBranchInvoice.invoiceId);
  expect(crossBranchUploadResponse.status()).toBe(404);

  const otherBranchPayment = await createStoredInvoiceUiSlipPayment(
    otherBranchInvoice.invoiceId,
    `payment-slips/${otherBranchInvoice.invoiceId}/branch-b-slip.png`,
  );
  const crossBranchViewResponse = await request.get(
    `${apiURL}/invoices/${otherBranchInvoice.invoiceId}/payments/${otherBranchPayment.id}/slip-file`,
  );
  expect(crossBranchViewResponse.status()).toBe(404);
});

test('accountant can open invoice list and detail', async ({ context, page, request }) => {
  const { primaryInvoice } = getInvoicesUiFixturesOrSkip();
  await signInAsInvoiceUiAccountant(request, context);

  await page.goto('/invoices');
  await expect(page.getByRole('heading', { name: 'ใบแจ้งหนี้' })).toBeVisible();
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
  await expect(page.getByText('ยังไม่ได้ตั้งค่าข้อมูลรับชำระเงิน')).toBeVisible();
});

test('staff can upload slip image and verify payment', async ({ context, page, request }) => {
  const { primaryInvoice } = getInvoicesUiFixturesOrSkip();
  await signInAsInvoiceUiAccountant(request, context);

  await page.goto(`/invoices/${primaryInvoice.invoiceId}`);
  await page.getByLabel('Amount').fill('1070');
  await page.getByTestId('invoice-slip-file-input').setInputFiles({
    name: `promptpay-slip-${Date.now()}.png`,
    mimeType: 'image/png',
    buffer: ONE_PIXEL_PNG,
  });
  await page.getByLabel('Reference').fill(`promptpay-${Date.now()}`);
  await page.getByTestId('invoice-slip-submit').click();

  await expect(page.getByText('PENDING_VERIFICATION')).toBeVisible();
  await expect(page.getByRole('link', { name: 'View slip' })).toBeVisible();

  const payment = await findLatestInvoiceUiPayment(primaryInvoice.invoiceId);
  expect(payment, 'uploaded payment should exist').toBeTruthy();
  expect(payment?.status).toBe('PENDING_VERIFICATION');
  expect(payment?.slipObjectKey, 'stored slip key should be generated server-side').toMatch(
    /^payment-slips\/[a-f0-9]{24}\/[0-9a-f-]{36}-[a-f0-9]{16}\.png$/,
  );
  expect(payment?.slipObjectKey).not.toContain(primaryInvoice.invoiceId);
  expect(payment?.slipObjectKey).not.toContain('data:');
  expect(payment?.slipObjectKey).not.toContain('promptpay-slip');

  const slipFileResponse = await request.get(
    `${getApiURL()}/invoices/${primaryInvoice.invoiceId}/payments/${payment!.id}/slip-file`,
  );
  expect(slipFileResponse.ok(), 'protected slip file route should return the uploaded image').toBeTruthy();
  expect(slipFileResponse.headers()['content-type']).toContain('image/png');

  await page.getByTestId('invoice-payment-verify').click();

  await expect(page.getByText('VERIFIED', { exact: true })).toBeVisible();
  await expect(page.getByText('PAID', { exact: true })).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions').getByText('ใบแจ้งหนี้นี้ชำระเงินแล้ว')).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions').getByText('หลังโอนแล้ว ให้ส่งหลักฐานสลิปให้ทีมงานตรวจสอบ')).toHaveCount(0);
});

test('staff can reject payment while invoice remains issued', async ({ context, page, request }) => {
  const { rejectInvoice } = getInvoicesUiFixturesOrSkip();
  await signInAsInvoiceUiAccountant(request, context);

  await page.goto(`/invoices/${rejectInvoice.invoiceId}`);
  await page.getByLabel('Amount').fill('1070');
  await page.getByLabel('Method').selectOption('TRANSFER');
  await page.getByTestId('invoice-slip-file-input').setInputFiles({
    name: `transfer-slip-${Date.now()}.png`,
    mimeType: 'image/png',
    buffer: ONE_PIXEL_PNG,
  });
  await page.getByLabel('Reference').fill(`transfer-${Date.now()}`);
  await page.getByTestId('invoice-slip-submit').click();

  await expect(page.getByText('PENDING_VERIFICATION')).toBeVisible();
  await expect(page.getByRole('link', { name: 'View slip' })).toBeVisible();
  await page.getByLabel('Rejection reason').fill('Slip amount does not match invoice');
  await page.getByTestId('invoice-payment-reject').click();

  await expect(page.getByText('REJECTED', { exact: true })).toBeVisible();
  await expect(page.getByText('Slip amount does not match invoice')).toBeVisible();
  await expect(page.getByText('ISSUED', { exact: true })).toBeVisible();
});
