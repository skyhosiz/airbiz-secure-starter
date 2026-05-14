import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from '../helpers/auth';

type CustomerListItem = {
  id: string;
};

type CustomerJob = {
  status?: string;
  technician?: {
    fullName?: string;
  } | null;
};

type CustomerDetail = {
  id: string;
  locations: unknown[];
  units: unknown[];
  jobs: CustomerJob[];
};

const ACTIVE_JOB_STATUSES = ['EN_ROUTE', 'IN_PROGRESS'] as const;

test('customer detail renders readonly operational summary metrics', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const customersResponse = await request.get(`${apiURL}/customers`);
  expect(customersResponse.ok(), `GET ${apiURL}/customers should succeed`).toBeTruthy();

  const customers = (await customersResponse.json()) as CustomerListItem[];
  const customer = customers[0];

  test.skip(!customer, 'ต้องมี customer อย่างน้อย 1 คนก่อนรัน E2E นี้');
  if (!customer) {
    return;
  }

  const detailResponse = await request.get(`${apiURL}/customers/${customer.id}`);
  expect(detailResponse.ok(), `GET ${apiURL}/customers/${customer.id} should succeed`).toBeTruthy();

  const detail = (await detailResponse.json()) as CustomerDetail;
  expect(detail.id).toBe(customer.id);
  expect(Array.isArray(detail.locations), 'customer detail should include locations array').toBeTruthy();
  expect(Array.isArray(detail.units), 'customer detail should include units array').toBeTruthy();
  expect(Array.isArray(detail.jobs), 'customer detail should include jobs array').toBeTruthy();

  for (const job of detail.jobs) {
    expect(Object.prototype.hasOwnProperty.call(job, 'status'), 'each customer job should include status').toBeTruthy();
    expect(Object.prototype.hasOwnProperty.call(job, 'technician'), 'each customer job should include technician').toBeTruthy();
  }

  const expectedMetrics = [
    { title: 'ที่อยู่บริการ', value: detail.locations.length },
    { title: 'เครื่องแอร์', value: detail.units.length },
    { title: 'งานทั้งหมด', value: detail.jobs.length },
    {
      title: 'งานที่กำลังดำเนินการ',
      value: detail.jobs.filter((job) => ACTIVE_JOB_STATUSES.includes(job.status as (typeof ACTIVE_JOB_STATUSES)[number])).length,
    },
    { title: 'งานยังไม่ระบุช่าง', value: detail.jobs.filter((job) => !job.technician).length },
  ];

  await page.goto(`/customers/${customer.id}`);

  for (const metric of expectedMetrics) {
    const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: metric.title });

    await expect(metricCard).toBeVisible();
    await expect(metricCard.locator('.summary-card__value')).toHaveText(metric.value.toString());
  }
});
