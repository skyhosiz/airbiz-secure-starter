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
