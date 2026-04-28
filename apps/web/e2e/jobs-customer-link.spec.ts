import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from './helpers/auth';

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
  const job = jobs.find((candidate) => candidate.customerId && candidate.customer?.fullName);

  test.skip(!job, 'Requires at least one job with customer data');
  if (!job) {
    return;
  }

  const customerResponse = await request.get(`${apiURL}/customers/${job.customerId}`);
  expect(customerResponse.ok(), `GET ${apiURL}/customers/${job.customerId} should succeed`).toBeTruthy();

  const customer = (await customerResponse.json()) as CustomerDetail;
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
