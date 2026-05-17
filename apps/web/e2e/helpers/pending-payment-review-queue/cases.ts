// RTE: Test case bodies for pending payment review queue E2E.
// Boundary: preserves staff queue assertions only; payment decisions stay on existing invoice verify/reject paths.
import { expect, request as playwrightRequest, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext, getApiURL } from '../auth';
import type { LoginCredentials } from '../self-contained-fixtures';
import { expectNoUnsafeQueueText, getPendingReviewRow } from './assertions';
import { getInvoiceAndPaymentState } from './queries';
import { getPendingPaymentReviewQueueFixturesOrSkip } from './state';
import type { PendingPaymentReviewInvoiceFixture } from './types';
import { openQueueVerifyConfirmation } from './verify-confirmation';
type QueueCaseContext = { page: Page; context: BrowserContext; request: APIRequestContext };
async function openReviewPageAs(caseContext: QueueCaseContext, credentials: LoginCredentials) {
  await authenticateBrowserContext(caseContext.request, caseContext.context, credentials);
  await caseContext.page.goto('/payments/review');
}
async function expectManualReviewFirst(invoice: PendingPaymentReviewInvoiceFixture) {
  const state = await getInvoiceAndPaymentState(invoice.invoiceId, invoice.paymentId);
  expect(state.invoice?.status).toBe('ISSUED');
  expect(state.payment?.status).toBe('PENDING_VERIFICATION');
}
export async function authorizedStaffCanAccessBranchScopedPendingEvidence(caseContext: QueueCaseContext) {
  const { page } = caseContext;
  const { ownerCredentials, branchAInvoice, branchBInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();
  await openReviewPageAs(caseContext, ownerCredentials);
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
  await expectManualReviewFirst(branchAInvoice);
}
export async function queueSurfacesOperationalFlags(caseContext: QueueCaseContext) {
  const { page } = caseContext;
  const { ownerCredentials, duplicateInvoice, amountMismatchInvoice, expiredIntentInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();
  await openReviewPageAs(caseContext, ownerCredentials);
  const duplicateRows = getPendingReviewRow(page, duplicateInvoice.invoiceNumber);
  await expect(duplicateRows).toHaveCount(2);
  await expect(duplicateRows.first().getByTestId('pending-payment-review-flag')).toContainText('มีหลักฐานรอตรวจมากกว่า 1 รายการ');
  const amountMismatchRow = getPendingReviewRow(page, amountMismatchInvoice.invoiceNumber);
  await expect(amountMismatchRow).toHaveCount(1);
  await expect(amountMismatchRow.getByTestId('pending-payment-review-flag')).toContainText('ยอดหลักฐาน');
  await expect(amountMismatchRow.getByTestId('pending-payment-review-flag')).toContainText('ไม่ตรงกับยอดใบแจ้งหนี้');
  const expiredIntentRow = getPendingReviewRow(page, expiredIntentInvoice.invoiceNumber);
  await expect(expiredIntentRow).toHaveCount(1);
  await expect(expiredIntentRow.getByTestId('pending-payment-review-flag')).toContainText('เลขอ้างอิงการชำระเงินไม่พร้อมใช้งานหรือหมดอายุแล้ว');
  for (const invoice of [duplicateInvoice, amountMismatchInvoice, expiredIntentInvoice]) {
    await expectManualReviewFirst(invoice);
  }
}
export async function queueLinksToInvoiceDetailReviewPath(caseContext: QueueCaseContext) {
  const { page } = caseContext;
  const { ownerCredentials, branchAInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();
  await openReviewPageAs(caseContext, ownerCredentials);
  const branchARow = getPendingReviewRow(page, branchAInvoice.invoiceNumber);
  await expect(branchARow).toHaveCount(1);
  await branchARow.getByTestId('pending-payment-review-link').click();
  await expect(page).toHaveURL(new RegExp(`/invoices/${branchAInvoice.invoiceId}$`));
  await expect(page.getByTestId('invoice-payment-verify')).toBeVisible();
  await expect(page.getByTestId('invoice-payment-reject')).toBeVisible();
  await expectManualReviewFirst(branchAInvoice);
  const verifyResponsePromise = page.waitForResponse((response) => response.request().method() === 'PATCH' && response.url().includes(`/invoices/${branchAInvoice.invoiceId}/payments/${branchAInvoice.paymentId}/verify`));
  await openQueueVerifyConfirmation(page);
  await page.getByTestId('invoice-payment-verify-confirm').click();
  expect((await verifyResponsePromise).status()).toBe(200);
  await expect.poll(async () => (await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId)).invoice?.status).toBe('PAID');
  await expect.poll(async () => (await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId)).payment?.status).toBe('VERIFIED');
}
export async function publicAndDisallowedUsersCannotAccessQueue(caseContext: QueueCaseContext) {
  const { page, context, request } = caseContext;
  const { technicianCredentials, branchBInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();
  await page.goto('/payments/review');
  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fpayments%2Freview|\/login\?redirectTo=\/payments\/review/);
  await authenticateBrowserContext(request, context, technicianCredentials);
  await page.goto('/payments/review');
  await expect(page.getByTestId('pending-payment-review-denied')).toBeVisible();
  await expect(page.getByTestId('pending-payment-review-page')).toHaveCount(0);
  const publicContext = await playwrightRequest.newContext();
  try {
    const response = await publicContext.get(`${getApiURL()}/invoices/${branchBInvoice.invoiceId}/payments/${branchBInvoice.paymentId}/slip-file`);
    expect(response.status()).toBe(401);
  } finally {
    await publicContext.dispose();
  }
}
export async function branchScopedStaffCannotSeeAnotherBranchPendingPayment(caseContext: QueueCaseContext) {
  const { page } = caseContext;
  const { branchBAccountantCredentials, branchAInvoice, branchBInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();
  await openReviewPageAs(caseContext, branchBAccountantCredentials);
  await expect(page.getByTestId('pending-payment-review-page')).toBeVisible();
  const branchBRow = getPendingReviewRow(page, branchBInvoice.invoiceNumber);
  await expect(branchBRow).toHaveCount(1);
  await expect(branchBRow.getByTestId('pending-payment-review-flag')).toHaveCount(0);
  await expect(page.getByText(branchAInvoice.invoiceNumber)).toHaveCount(0);
  expectNoUnsafeQueueText((await page.locator('body').innerText()) ?? '', branchBInvoice.branchId);
}
