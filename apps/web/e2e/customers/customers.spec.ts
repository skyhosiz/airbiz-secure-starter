import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from '../helpers/auth';
import { createIsolatedCustomerFixture } from '../helpers/test-fixtures';

test('customers page loads', async ({ context, page, request }) => {
  await authenticateBrowserContext(request, context);
  await page.goto('/customers');

  await expect(page.getByRole('heading', { name: 'ลูกค้า', level: 1 })).toBeVisible();
});

test('edits an aircon unit from customer detail', async ({ context, page, request }) => {
  const sample = await createIsolatedCustomerFixture(request);
  const suffix = Date.now().toString();
  const nextBrand = `E2EBrand${suffix}`;
  const nextModel = `E2EModel${suffix}`;
  const nextBtu = '18000';

  await authenticateBrowserContext(request, context);
  await page.goto(`/customers/${sample.customerId}`);

  const brandInput = page.locator(`#airconUnitBrand-${sample.airconUnitId}`);
  const editForm = brandInput.locator('xpath=ancestor::form');

  await brandInput.fill(nextBrand);
  await page.locator(`#airconUnitModel-${sample.airconUnitId}`).fill(nextModel);
  await page.locator(`#airconUnitBtu-${sample.airconUnitId}`).fill(nextBtu);
  await editForm.locator('button[type="submit"]').click();

  await expect(page.getByText(nextBrand)).toBeVisible();
  await expect(page.getByText(nextModel)).toBeVisible();
  await expect(page.getByText(`BTU: ${nextBtu}`)).toBeVisible();
});

test('creates service location through bounded customer search options', async ({ context, page, request }) => {
  await authenticateBrowserContext(request, context);
  const suffix = Date.now().toString();
  const fullName = `SEC04 Search Customer ${suffix}`;
  const customerResponse = await request.post(`${process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000'}/customers`, {
    data: { branchId: 'client-branch-ignored', fullName, phone: `+668${suffix.slice(-8)}`, notes: `SEC04 search ${suffix}` },
  });
  expect(customerResponse.status()).toBe(201);
  const customer = (await customerResponse.json()) as { id: string };

  await page.goto('/customers');
  const browserSearch = await page.evaluate(
    async ({ apiUrl, customerId, query }) => {
      const parsedApiUrl = new URL(apiUrl);
      const browserHost = window.location.hostname;
      const localhostMismatch =
        (parsedApiUrl.hostname === 'localhost' && browserHost === '127.0.0.1') ||
        (parsedApiUrl.hostname === '127.0.0.1' && browserHost === 'localhost');
      if (localhostMismatch) parsedApiUrl.hostname = browserHost;
      const params = new URLSearchParams({ query });
      const response = await fetch(`${parsedApiUrl.toString().replace(/\/$/, '')}/customers/options?${params}`, {
        cache: 'no-store',
        credentials: 'include',
      });
      const payload = (await response.json()) as { customers: Array<{ id: string }> };
      return {
        hasCustomer: payload.customers.some((candidate) => candidate.id === customerId),
        status: response.status,
      };
    },
    { apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000', customerId: customer.id, query: fullName },
  );
  expect(browserSearch.status).toBe(200);
  expect(browserSearch.hasCustomer).toBeTruthy();
  await page.getByLabel('ค้นหาลูกค้า').fill(fullName);
  await page.locator(`#serviceLocationCustomerId option[value="${customer.id}"]`).waitFor({ state: 'attached' });
  await page.getByLabel('ลูกค้า', { exact: true }).selectOption(customer.id);
  await expect(page.getByLabel('ลูกค้า', { exact: true })).toHaveValue(customer.id);
  await page.getByLabel('ชื่อสถานที่').fill('SEC04 searchable site');
  await page.getByLabel('ที่อยู่บรรทัดแรก').fill('SEC04 searchable address');
  await page.getByLabel('เขต/อำเภอ').fill('เมือง');
  await page.getByLabel('จังหวัด').fill('กรุงเทพมหานคร');
  await page.getByLabel('รหัสไปรษณีย์').fill('10110');
  await page.getByRole('button', { name: 'บันทึกที่อยู่บริการ' }).click();

  await expect(page.getByText('สร้างที่อยู่บริการ SEC04 searchable site สำเร็จ')).toBeVisible();
});
