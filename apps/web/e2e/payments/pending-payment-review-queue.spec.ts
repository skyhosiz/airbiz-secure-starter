// RTE: Verifies the staff-only pending payment review queue for uploaded slip evidence.
// Boundary: Staff queue proof only; does not add direct verify/reject actions, public slip viewing, auto-paid behavior, QR, OCR, LINE, or bank integrations.
import { expect, request as playwrightRequest, test } from '@playwright/test';
import { authenticateBrowserContext, getApiURL } from '../helpers/auth';
import {
  cleanupPendingPaymentReviewQueueFixtures,
  expectNoUnsafeQueueText,
  getInvoiceAndPaymentState,
  getPendingPaymentReviewQueueFixturesOrSkip,
  getPendingReviewRow,
  setupPendingPaymentReviewQueueFixtures,
} from '../helpers/pending-payment-review-queue-fixtures';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await setupPendingPaymentReviewQueueFixtures();
});

test.afterAll(async () => {
  await cleanupPendingPaymentReviewQueueFixtures();
});

test('authorized staff can access pending review queue and sees branch-scoped pending evidence only', async ({ page, context, request }) => {
  const { ownerCredentials, branchAInvoice, branchBInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto('/payments/review');

  await expect(page.getByTestId('pending-payment-review-page')).toBeVisible();
  const branchARow = getPendingReviewRow(page, branchAInvoice.invoiceNumber);
  await expect(branchARow).toHaveCount(1);
  await expect(page.getByText(branchBInvoice.invoiceNumber)).toHaveCount(0);
  await expect(branchARow).toContainText('PENDING_VERIFICATION');
  await expect(branchARow.getByTestId('pending-payment-intent-reference')).toBeVisible();
  await expect(branchARow.getByTestId('pending-payment-review-flag')).toHaveCount(0);

  const pageText = (await page.locator('body').innerText()) ?? '';
  expect(pageText).toContain('ต้องให้พนักงานตรวจสอบก่อนใบแจ้งหนี้จะเป็น PAID');
  expectNoUnsafeQueueText(pageText, branchAInvoice.branchId);

  const state = await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId);
  expect(state.invoice?.status).toBe('ISSUED');
  expect(state.payment?.status).toBe('PENDING_VERIFICATION');
});

test('queue surfaces display-only operational flags while payment state remains manual-review first', async ({ page, context, request }) => {
  const { ownerCredentials, duplicateInvoice, amountMismatchInvoice, expiredIntentInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto('/payments/review');

  const duplicateRows = getPendingReviewRow(page, duplicateInvoice.invoiceNumber);
  await expect(duplicateRows).toHaveCount(2);
  await expect(duplicateRows.first().getByTestId('pending-payment-review-flag')).toContainText(
    'มีหลักฐานรอตรวจมากกว่า 1 รายการ',
  );

  const amountMismatchRow = getPendingReviewRow(page, amountMismatchInvoice.invoiceNumber);
  await expect(amountMismatchRow).toHaveCount(1);
  await expect(amountMismatchRow.getByTestId('pending-payment-review-flag')).toContainText('ยอดหลักฐาน');
  await expect(amountMismatchRow.getByTestId('pending-payment-review-flag')).toContainText('ไม่ตรงกับยอดใบแจ้งหนี้');

  const expiredIntentRow = getPendingReviewRow(page, expiredIntentInvoice.invoiceNumber);
  await expect(expiredIntentRow).toHaveCount(1);
  await expect(expiredIntentRow.getByTestId('pending-payment-review-flag')).toContainText(
    'เลขอ้างอิงการชำระเงินไม่พร้อมใช้งานหรือหมดอายุแล้ว',
  );

  for (const invoice of [duplicateInvoice, amountMismatchInvoice, expiredIntentInvoice]) {
    const state = await getInvoiceAndPaymentState(invoice.invoiceId, invoice.paymentId);
    expect(state.invoice?.status).toBe('ISSUED');
    expect(state.payment?.status).toBe('PENDING_VERIFICATION');
  }
});

test('queue links to invoice detail where existing verify/reject controls remain the review path', async ({ page, context, request }) => {
  const { ownerCredentials, branchAInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto('/payments/review');
  const branchARow = getPendingReviewRow(page, branchAInvoice.invoiceNumber);
  await expect(branchARow).toHaveCount(1);
  await branchARow.getByTestId('pending-payment-review-link').click();

  await expect(page).toHaveURL(new RegExp(`/invoices/${branchAInvoice.invoiceId}$`));
  await expect(page.getByTestId('invoice-payment-verify')).toBeVisible();
  await expect(page.getByTestId('invoice-payment-reject')).toBeVisible();

  const beforeVerify = await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId);
  expect(beforeVerify.invoice?.status).toBe('ISSUED');
  expect(beforeVerify.payment?.status).toBe('PENDING_VERIFICATION');

  const verifyResponsePromise = page.waitForResponse(
    (response) =>
      response.request().method() === 'PATCH' &&
      response.url().includes(`/invoices/${branchAInvoice.invoiceId}/payments/${branchAInvoice.paymentId}/verify`),
  );
  await page.getByTestId('invoice-payment-verify').click();
  const verifyResponse = await verifyResponsePromise;
  expect(verifyResponse.status()).toBe(200);

  await expect
    .poll(async () => (await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId)).invoice?.status)
    .toBe('PAID');
  await expect
    .poll(async () => (await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId)).payment?.status)
    .toBe('VERIFIED');
});

test('public and disallowed users cannot access the pending review queue or protected slip file', async ({ page, context, request }) => {
  const { technicianCredentials, branchBInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();

  await page.goto('/payments/review');
  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fpayments%2Freview|\/login\?redirectTo=\/payments\/review/);

  await authenticateBrowserContext(request, context, technicianCredentials);
  await page.goto('/payments/review');
  await expect(page.getByTestId('pending-payment-review-denied')).toBeVisible();
  await expect(page.getByTestId('pending-payment-review-page')).toHaveCount(0);

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicSlipResponse = await publicContext.get(
      `${getApiURL()}/invoices/${branchBInvoice.invoiceId}/payments/${branchBInvoice.paymentId}/slip-file`,
    );
    expect(publicSlipResponse.status()).toBe(401);
  } finally {
    await publicContext.dispose();
  }
});

test('branch-scoped staff cannot see another branch pending payment', async ({ page, context, request }) => {
  const { branchBAccountantCredentials, branchAInvoice, branchBInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();

  await authenticateBrowserContext(request, context, branchBAccountantCredentials);
  await page.goto('/payments/review');

  await expect(page.getByTestId('pending-payment-review-page')).toBeVisible();
  const branchBRow = getPendingReviewRow(page, branchBInvoice.invoiceNumber);
  await expect(branchBRow).toHaveCount(1);
  await expect(branchBRow.getByTestId('pending-payment-review-flag')).toHaveCount(0);
  await expect(page.getByText(branchAInvoice.invoiceNumber)).toHaveCount(0);

  const pageText = (await page.locator('body').innerText()) ?? '';
  expectNoUnsafeQueueText(pageText, branchBInvoice.branchId);
});
