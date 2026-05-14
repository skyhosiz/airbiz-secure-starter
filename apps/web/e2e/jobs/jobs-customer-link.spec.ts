import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from '../helpers/auth';

type JobListItem = {
  id: string;
  customerId: string;
  customer: {
    fullName: string;
  };
};

type CustomerDetail = {
  id: string;
  fullName: string;
  phone: string;
  locations: unknown[];
  jobs: unknown[];
};

test('jobs page customer link opens readonly customer detail', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const jobsResponse = await request.get(`${apiURL}/jobs`);
  expect(jobsResponse.ok(), `GET ${apiURL}/jobs should succeed`).toBeTruthy();

  const jobs = (await jobsResponse.json()) as JobListItem[];
  let sample: { job: JobListItem; customer: CustomerDetail } | null = null;

  for (const candidate of jobs) {
    if (!candidate.customerId || !candidate.customer?.fullName) {
      continue;
    }

    const customerResponse = await request.get(`${apiURL}/customers/${candidate.customerId}`);
    if (!customerResponse.ok()) {
      continue;
    }

    const customer = (await customerResponse.json()) as CustomerDetail;
    sample = { job: candidate, customer };
    break;
  }

  test.skip(!sample, 'Requires at least one same-branch job with customer data');
  if (!sample) {
    return;
  }

  const { job, customer } = sample;
  expect(customer.id).toBe(job.customerId);
  expect(customer.fullName).toBe(job.customer.fullName);
  expect(customer.phone).toBeTruthy();
  expect(Array.isArray(customer.locations), 'customer detail should include locations array').toBeTruthy();
  expect(Array.isArray(customer.jobs), 'customer detail should include jobs array').toBeTruthy();

  await page.goto('/jobs');

  const customerLink = page.locator(`a[href="/customers/${job.customerId}"]`, { hasText: job.customer.fullName }).first();
  await expect(customerLink).toBeVisible();

  await customerLink.click();
  await expect(page).toHaveURL(new RegExp(`/customers/${job.customerId}$`));
  await expect(page.getByRole('heading', { name: customer.fullName })).toBeVisible();
  await expect(page.getByText(customer.phone)).toBeVisible();
});
