import { expect, test } from '@playwright/test';
import { authenticateBrowserContext, getTechnicianAuthCredentials } from '../helpers/auth';

test('customers redirects unauthenticated users to login with safe return path', async ({ page }) => {
  await page.goto('/customers');

  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fcustomers$|\/login\?redirectTo=\/customers$/);
});

test('customer detail redirects unauthenticated users to login with safe return path', async ({ page }) => {
  await page.goto('/customers/customer-auth-check');

  await expect(page).toHaveURL(
    /\/login\?redirectTo=%2Fcustomers%2Fcustomer-auth-check$|\/login\?redirectTo=\/customers\/customer-auth-check$/,
  );
});

test('customers shows access denied for authenticated technician users', async ({ context, page, request }) => {
  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());
  await page.goto('/customers');

  await expect(page).toHaveURL(/\/customers$/);
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงหน้าลูกค้า' })).toBeVisible();
  await expect(page.getByText('บัญชีนี้ยังไม่มีสิทธิ์ดูและจัดการข้อมูลลูกค้า')).toBeVisible();
});

test('customer detail shows access denied for authenticated technician users', async ({ context, page, request }) => {
  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());
  await page.goto('/customers/customer-auth-check');

  await expect(page).toHaveURL(/\/customers\/customer-auth-check$/);
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงหน้าลูกค้า' })).toBeVisible();
  await expect(page.getByText('บัญชีนี้ยังไม่มีสิทธิ์ดูและจัดการข้อมูลลูกค้า')).toBeVisible();
});
