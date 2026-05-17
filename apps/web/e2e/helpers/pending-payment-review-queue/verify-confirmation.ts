// RTE: Browser assertion helper for invoice verify confirmation reached from the review queue.
// Boundary: UI proof only; does not call payment APIs directly.
import { expect, type Page } from '@playwright/test';

export async function openQueueVerifyConfirmation(page: Page) {
  await page.getByTestId('invoice-payment-verify').click();
  await expect(page.getByTestId('invoice-payment-verify-confirm')).toBeVisible();
}
