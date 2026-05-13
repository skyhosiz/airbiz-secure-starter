// RTE: Invalid public payment token cases.
// Boundary: public invalid-link assertion helper only.
import { expect, type Page } from '@playwright/test';
import { expectNoUnsafeRenderedText } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { setupState } from './state';

export async function requireInvalidExpiredAndRevokedTokensSafeState(page: Page) {
  const { expiredToken, revokedToken } = getFixturesOrSkip();

  for (const token of ['not-a-real-token', expiredToken, revokedToken]) {
    await page.goto(`/pay/${token}`);
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByTestId('public-payment-invalid')).toBeVisible();
    await expect(page.getByTestId('public-payment-invalid')).toContainText('ลิงก์ชำระเงินไม่พร้อมใช้งาน');
    const pageText = (await page.locator('body').innerText()) ?? '';
    await expectNoUnsafeRenderedText(pageText, setupState.branchId);
  }
}
