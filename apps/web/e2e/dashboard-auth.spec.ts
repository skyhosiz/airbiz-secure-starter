import { expect, test } from '@playwright/test';

test('dashboard redirects unauthenticated users to login with safe return path', async ({ page }) => {
  await page.goto('/dashboard');

  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fdashboard$|\/login\?redirectTo=\/dashboard$/);
});
