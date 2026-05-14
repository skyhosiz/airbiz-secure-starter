import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from '../helpers/auth';

type CustomerListItem = {
  locations?: unknown[];
};

test('customers page renders readonly operational summary metrics', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const customersResponse = await request.get(`${apiURL}/customers`);
  expect(customersResponse.ok(), `GET ${apiURL}/customers should succeed`).toBeTruthy();

  const customers = (await customersResponse.json()) as CustomerListItem[];
  expect(Array.isArray(customers), 'GET /customers should return an array').toBeTruthy();

  for (const customer of customers) {
    expect(Object.prototype.hasOwnProperty.call(customer, 'locations'), 'each customer should include locations').toBeTruthy();
  }

  const expectedMetrics = [
    { title: 'ลูกค้าทั้งหมด', value: customers.length },
    { title: 'ที่อยู่บริการทั้งหมด', value: customers.reduce((total, customer) => total + (customer.locations?.length ?? 0), 0) },
    { title: 'ลูกค้ายังไม่มีที่อยู่บริการ', value: customers.filter((customer) => (customer.locations?.length ?? 0) === 0).length },
  ];

  await page.goto('/customers');

  for (const metric of expectedMetrics) {
    const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: metric.title });

    await expect(metricCard).toBeVisible();
    await expect(metricCard.locator('.summary-card__value')).toHaveText(metric.value.toString());
  }
});
