// RTE: Verifies the full customer payment portal happy path from staff link generation to staff verification.
// Boundary: E2E proof only; does not add public slip viewing, auto-paid behavior, QR, OCR, LINE, bank APIs, or storage migration.
import { expect, test } from '@playwright/test';
import { authenticateBrowserContext, getApiURL } from '../helpers/auth';
import {
  cleanupCustomerPaymentHappyPathFixtures,
  expectNoUnsafePublicText,
  findCustomerPaymentHappyPathState,
  getCustomerPaymentHappyPathFixturesOrSkip,
  recordCustomerPaymentHappyPathPaymentId,
  setupCustomerPaymentHappyPathFixtures,
  type CustomerPaymentHappyPathStaffInvoiceResponse,
} from '../helpers/customer-payment-happy-path-fixtures';
import { ONE_PIXEL_PNG, publicPathFromPaymentLink } from '../helpers/payment-fixtures';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await setupCustomerPaymentHappyPathFixtures();
});

test.afterAll(async () => {
  await cleanupCustomerPaymentHappyPathFixtures();
});

test('staff creates payment link, customer uploads slip, and staff verification is required before paid', async ({ page, context, browser, request }) => {
  const { ownerCredentials, invoice } = getCustomerPaymentHappyPathFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto(`/invoices/${invoice.invoiceId}`);

  await expect(page.getByTestId('staff-payment-link-controls')).toBeVisible();
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-generate').click();
  await expect(page.getByTestId('staff-payment-link-url')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-metadata')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-reference')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('ACTIVE');
  await expect(page.getByTestId('staff-payment-intent-note')).toContainText(
    'เลขอ้างอิงที่คาดหวังสำหรับการชำระเงิน ไม่ใช่หลักฐานว่าเงินเข้าแล้ว',
  );

  const freshPaymentLink = await page.getByTestId('staff-payment-link-url').inputValue();
  const publicPath = publicPathFromPaymentLink(freshPaymentLink);
  expect(publicPath.startsWith('/pay/')).toBeTruthy();

  const publicContext = await browser.newContext();
  const publicPage = await publicContext.newPage();
  try {
    await publicPage.goto(publicPath);
    await expect(publicPage).not.toHaveURL(/\/login/);
    await expect(publicPage.getByTestId('public-payment-page')).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: invoice.invoiceNumber })).toBeVisible();
    await expect(publicPage.getByTestId('public-payment-reference')).toBeVisible();
    await expect(publicPage.getByTestId('public-payment-reference-note')).toContainText(
      'เลขอ้างอิงนี้ใช้สำหรับติดตามรายการเท่านั้น',
    );
    await expect(publicPage.locator('body')).not.toContainText('Dashboard');
    await expect(publicPage.locator('body')).not.toContainText('Invoices');
    await expectNoUnsafePublicText((await publicPage.locator('body').innerText()) ?? '', invoice.branchId);

    await publicPage.getByTestId('public-slip-file-input').setInputFiles({
      name: 'customer-payment-happy-path-slip.png',
      mimeType: 'image/png',
      buffer: ONE_PIXEL_PNG,
    });
    await publicPage.getByTestId('public-slip-submit').click();
    await expect(publicPage.getByTestId('public-slip-success')).toContainText('รอเจ้าหน้าที่ตรวจสอบ');
    await expect(publicPage.getByTestId('public-slip-success')).not.toContainText('ชำระแล้ว');

    const stateAfterUpload = await findCustomerPaymentHappyPathState(invoice.invoiceId);
    expect(stateAfterUpload, 'invoice should remain available after public upload').toBeTruthy();
    expect(stateAfterUpload!.status).toBe('ISSUED');
    expect(stateAfterUpload!.payments).toHaveLength(1);
    expect(stateAfterUpload!.payments[0].invoiceId).toBe(invoice.invoiceId);
    expect(stateAfterUpload!.payments[0].status).toBe('PENDING_VERIFICATION');
    recordCustomerPaymentHappyPathPaymentId(stateAfterUpload!.payments[0].id);

    await page.goto(`/invoices/${invoice.invoiceId}`);
    await expect(page.getByTestId('invoice-slip-view')).toBeVisible();
    await expect(page.getByTestId('invoice-payment-verify')).toBeVisible();
    await expect(page.getByTestId('invoice-payment-decision-note')).toContainText('Verify only after checking real-money receipt');
    await expect(page.getByText('PENDING_VERIFICATION')).toBeVisible();

    const invoiceSummary = page.locator('section.card').filter({ has: page.getByRole('heading', { name: 'Invoice summary' }) });
    await page.getByTestId('invoice-payment-verify').click();
    await expect(page.getByTestId('invoice-payment-verify-confirm')).toBeVisible();
    await expect(invoiceSummary.locator('dd').filter({ hasText: /^PAID$/ })).toHaveCount(0);
    await page.getByTestId('invoice-payment-verify-confirm').click();
    await expect(invoiceSummary.locator('dd').filter({ hasText: /^PAID$/ })).toBeVisible();

    const detailResponse = await request.get(`${getApiURL()}/invoices/${invoice.invoiceId}`);
    expect(detailResponse.status()).toBe(200);
    const staffInvoice = (await detailResponse.json()) as CustomerPaymentHappyPathStaffInvoiceResponse;
    expect(staffInvoice.status).toBe('PAID');
  } finally {
    await publicContext.close();
  }
});
