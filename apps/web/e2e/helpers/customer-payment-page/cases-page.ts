// RTE: Customer payment page safe render case.
// Boundary: public page assertion helper only.
import { expect, type Page } from '@playwright/test';
import { expectNoUnsafeRenderedText } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { setupState } from './state';

export async function requirePublicPaymentPageSafeInvoiceData(page: Page) {
  const { primaryInvoice } = getFixturesOrSkip();

  await page.goto(`/pay/${primaryInvoice.token}`);

  await expect(page).not.toHaveURL(/\/login/);
  await expect(page.getByTestId('public-payment-page')).toBeVisible();
  await expect(page.getByRole('heading', { name: primaryInvoice.invoiceNumber })).toBeVisible();
  await expect(page.getByTestId('public-invoice-summary')).toContainText(primaryInvoice.invoiceNumber);
  await expect(page.getByTestId('public-invoice-summary')).toContainText('1,070.00');
  await expect(page.getByTestId('public-thai-payment-instructions')).toContainText('คำแนะนำการชำระเงิน');
  await expect(page.getByTestId('public-payment-status')).toContainText('รอส่งหลักฐานการชำระเงิน');
  await expect(page.getByTestId('public-payment-reference')).toBeVisible();
  await expect(page.getByTestId('public-payment-reference-note')).toContainText('เลขอ้างอิงนี้ใช้สำหรับติดตามรายการเท่านั้น');
  await expect(page.getByText(/E2E Public Customer A/)).toBeVisible();
  await expect(page.getByText(/Aircon cleaning public page A/)).toBeVisible();
  await expect(page.getByText(/Public safe service location A/)).toBeVisible();

  const pageText = (await page.locator('body').innerText()) ?? '';
  await expectNoUnsafeRenderedText(pageText, setupState.branchId);
}
