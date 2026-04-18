import { expect, test } from '@playwright/test';

type CustomerListItem = {
  id: string;
};

type AirconUnit = {
  id: string;
};

type CustomerDetail = {
  id: string;
  units: AirconUnit[];
};

test('customers page loads', async ({ page }) => {
  await page.goto('/customers');

  await expect(page.getByRole('heading', { name: 'ลูกค้า', level: 1 })).toBeVisible();
});

test('edits an aircon unit from customer detail', async ({ page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  const customersResponse = await request.get(`${apiURL}/customers`);
  expect(customersResponse.ok(), `GET ${apiURL}/customers should succeed`).toBeTruthy();

  const customers = (await customersResponse.json()) as CustomerListItem[];
  let sample: { customerId: string; unitId: string } | null = null;

  for (const customer of customers) {
    const detailResponse = await request.get(`${apiURL}/customers/${customer.id}`);
    expect(detailResponse.ok(), `GET ${apiURL}/customers/${customer.id} should succeed`).toBeTruthy();

    const detail = (await detailResponse.json()) as CustomerDetail;
    const unit = detail.units[0];
    if (unit) {
      sample = { customerId: detail.id, unitId: unit.id };
      break;
    }
  }

  test.skip(!sample, 'ต้องมี customer อย่างน้อย 1 คนที่มี aircon unit ก่อนรัน E2E นี้');
  if (!sample) {
    return;
  }

  const suffix = Date.now().toString();
  const nextBrand = `E2EBrand${suffix}`;
  const nextModel = `E2EModel${suffix}`;
  const nextBtu = '18000';

  await page.goto(`/customers/${sample.customerId}`);

  const brandInput = page.locator(`#airconUnitBrand-${sample.unitId}`);
  const editForm = brandInput.locator('xpath=ancestor::form');

  await brandInput.fill(nextBrand);
  await page.locator(`#airconUnitModel-${sample.unitId}`).fill(nextModel);
  await page.locator(`#airconUnitBtu-${sample.unitId}`).fill(nextBtu);
  await editForm.locator('button[type="submit"]').click();

  await expect(page.getByText(nextBrand)).toBeVisible();
  await expect(page.getByText(nextModel)).toBeVisible();
  await expect(page.getByText(`BTU: ${nextBtu}`)).toBeVisible();
});
