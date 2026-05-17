// RTE: Browser assertion helper for the invoice UI manual verify confirmation.
// Boundary: UI proof only; does not call payment APIs directly.
import { expect, type Page } from '@playwright/test';

export async function confirmInvoiceUiPayment(page: Page) {
  await page.getByTestId('invoice-payment-verify').click();
  await expect(page.getByTestId('invoice-payment-verify-confirm')).toBeVisible();
  await expect(page.getByText('PAID', { exact: true })).toHaveCount(0);
  await page.getByTestId('invoice-payment-verify-cancel').click();
  await expect(page.getByTestId('invoice-payment-verify-confirm')).toHaveCount(0);
  await page.getByTestId('invoice-payment-verify').click();
  await page.getByTestId('invoice-payment-verify-confirm').click();
}
