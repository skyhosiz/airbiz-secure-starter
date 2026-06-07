import { expect, test } from '@playwright/test';
import { authenticateBrowserContext, getTechnicianAuthCredentials } from '../helpers/auth';

test('jobs redirects unauthenticated users to login with safe return path', async ({ page }) => {
  await page.goto('/jobs');

  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fjobs$|\/login\?redirectTo=\/jobs$/);
});

test('job detail redirects unauthenticated users to login with safe return path', async ({ page }) => {
  await page.goto('/jobs/not-a-real-job-id');

  await expect(page).toHaveURL(
    /\/login\?redirectTo=%2Fjobs%2Fnot-a-real-job-id$|\/login\?redirectTo=\/jobs\/not-a-real-job-id$/,
  );
});

test('jobs shows access denied for authenticated technician users', async ({ context, page, request }) => {
  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());
  await page.goto('/jobs');

  await expect(page).toHaveURL(/\/jobs$/);
  await expect(page.locator('.card h2')).toBeVisible();
});

test('job detail shows access denied for authenticated technician users', async ({ context, page, request }) => {
  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());
  await page.goto('/jobs/not-a-real-job-id');

  await expect(page).toHaveURL(/\/jobs\/not-a-real-job-id$/);
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงงานนี้' })).toBeVisible();
  await expect(page.getByText('บัญชีนี้ยังไม่มีสิทธิ์ดูรายละเอียดงานนี้ หากต้องใช้สิทธิ์นี้ให้ติดต่อ Owner หรือ Admin')).toBeVisible();
});
