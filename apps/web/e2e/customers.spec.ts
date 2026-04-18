import { expect, test } from '@playwright/test';

test('customers page loads', async ({ page }) => {
  await page.goto('/customers');

  await expect(page.getByRole('heading', { name: 'ลูกค้า', level: 1 })).toBeVisible();
});
