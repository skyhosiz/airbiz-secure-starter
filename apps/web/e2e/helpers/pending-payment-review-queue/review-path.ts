// RTE: Verifies the queue links to the existing invoice payment decision path.
// Boundary: browser UI proof only; review decisions stay on invoice detail.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext } from '../auth';
import { expectQueueReviewLinkGuidance, expectPostVerifyGuidance } from './post-action-guidance';
import { getPendingReviewRow } from './assertions';
import { getInvoiceAndPaymentState } from './queries';
import { getPendingPaymentReviewQueueFixturesOrSkip } from './state';
import { openQueueVerifyConfirmation } from './verify-confirmation';

type QueueCaseContext = { page: Page; context: BrowserContext; request: APIRequestContext };

export async function queueLinksToInvoiceDetailReviewPath(caseContext: QueueCaseContext) {
  const { page, context, request } = caseContext;
  const { ownerCredentials, branchAInvoice } = getPendingPaymentReviewQueueFixturesOrSkip();
  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto('/payments/review');
  const branchARow = getPendingReviewRow(page, branchAInvoice.invoiceNumber);
  await expect(branchARow).toHaveCount(1);
  await expectQueueReviewLinkGuidance(branchARow);
  await branchARow.getByTestId('pending-payment-review-link').click();
  await expect(page).toHaveURL(new RegExp(`/invoices/${branchAInvoice.invoiceId}$`));
  await expect(page.getByTestId('invoice-payment-verify')).toBeVisible();
  await expect(page.getByTestId('invoice-payment-reject')).toBeVisible();
  await expectManualReviewFirst(branchAInvoice.invoiceId, branchAInvoice.paymentId);
  const verifyResponsePromise = page.waitForResponse((response) => response.request().method() === 'PATCH' && response.url().includes(`/invoices/${branchAInvoice.invoiceId}/payments/${branchAInvoice.paymentId}/verify`));
  await openQueueVerifyConfirmation(page);
  await page.getByTestId('invoice-payment-verify-confirm').click();
  expect((await verifyResponsePromise).status()).toBe(200);
  await expectPostVerifyGuidance(page);
  await expect.poll(async () => (await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId)).invoice?.status).toBe('PAID');
  await expect.poll(async () => (await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId)).payment?.status).toBe('VERIFIED');
}

async function expectManualReviewFirst(invoiceId: string, paymentId: string) {
  const state = await getInvoiceAndPaymentState(invoiceId, paymentId);
  expect(state.invoice?.status).toBe('ISSUED');
  expect(state.payment?.status).toBe('PENDING_VERIFICATION');
}
