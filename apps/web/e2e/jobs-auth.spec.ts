import { expect, test } from '@playwright/test';
import { authenticateBrowserContext, getTechnicianAuthCredentials } from './helpers/auth';

test('jobs redirects unauthenticated users to login with safe return path', async ({ page }) => {
  await page.goto('/jobs');

  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fjobs$|\/login\?redirectTo=\/jobs$/);
});

test('jobs shows access denied for authenticated technician users', async ({ context, page, request }) => {
  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());
  await page.goto('/jobs');

  await expect(page).toHaveURL(/\/jobs$/);
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงหน้างาน' })).toBeVisible();
  await expect(page.getByText('บัญชีนี้ยังไม่มีสิทธิ์ดูและจัดการรายการงาน Dispatch')).toBeVisible();
});
