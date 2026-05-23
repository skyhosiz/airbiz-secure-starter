import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from '../helpers/auth';
import {
  createCustomerListSummaryFixture,
  deleteCustomerListSummaryFixture,
  type CustomerListSummaryFixture,
} from '../helpers/customers-list-summary';

type CustomerListSummary = {
  totalCustomers: number;
  serviceLocationCount: number;
  customersWithoutServiceLocation: number;
};

test('customers page renders bounded readonly list summary metrics', async ({ context, page, request }) => {
  const identity = await authenticateBrowserContext(request, context);
  let fixture: CustomerListSummaryFixture | null = null;

  try {
    fixture = await createCustomerListSummaryFixture(identity.branchId);
    await page.goto('/customers');

    const metricCards = [
      { title: 'ลูกค้าทั้งหมด', minimum: fixture.branchCustomerIds.length },
      { title: 'ที่อยู่บริการทั้งหมด', minimum: fixture.branchServiceLocationIds.length },
      { title: 'ลูกค้ายังไม่มีที่อยู่บริการ', minimum: fixture.branchCustomerIds.length - fixture.branchServiceLocationIds.length },
    ];

    for (const metric of metricCards) {
      const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: metric.title });
      await expect(metricCard).toBeVisible();
      const value = Number(await metricCard.locator('.summary-card__value').innerText());
      expect(value).toBeGreaterThanOrEqual(metric.minimum);
    }

    await expect(page.getByText(fixture.hiddenNotes)).toHaveCount(0);
    await expect(page.getByText(fixture.hiddenAddress)).toHaveCount(0);
  } finally {
    await deleteCustomerListSummaryFixture(fixture);
  }
});
