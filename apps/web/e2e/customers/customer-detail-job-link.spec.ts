import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { authenticateBrowserContext } from '../helpers/auth';

type CustomerListItem = {
  id: string;
};

type CustomerJob = {
  id: string;
  serviceType: string;
};

type CustomerDetail = {
  id: string;
  jobs: CustomerJob[];
};

type JobDetail = {
  id: string;
  status: string;
  serviceType: string;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
};

test('customer detail job link opens readonly job detail', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const customersResponse = await request.get(`${apiURL}/customers`);
  expect(customersResponse.ok(), `GET ${apiURL}/customers should succeed`).toBeTruthy();

  const customers = (await customersResponse.json()) as CustomerListItem[];
  let selectedCustomer: CustomerListItem | undefined;
  let selectedDetail: CustomerDetail | undefined;
  let selectedJob: CustomerJob | undefined;

  for (const customer of customers) {
    const detailResponse = await request.get(`${apiURL}/customers/${customer.id}`);
    expect(detailResponse.ok(), `GET ${apiURL}/customers/${customer.id} should succeed`).toBeTruthy();

    const detail = (await detailResponse.json()) as CustomerDetail;
    expect(detail.id).toBe(customer.id);
    expect(Array.isArray(detail.jobs), 'customer detail should include jobs array').toBeTruthy();

    const job = detail.jobs[0];
    if (job) {
      selectedCustomer = customer;
      selectedDetail = detail;
      selectedJob = job;
      break;
    }
  }

  test.skip(!selectedCustomer || !selectedDetail || !selectedJob, 'Requires at least one customer with one job');
  if (!selectedCustomer || !selectedDetail || !selectedJob) {
    return;
  }

  expect(selectedJob.id).toBeTruthy();
  expect(selectedJob.serviceType).toBeTruthy();

  const jobDetailResponse = await request.get(`${apiURL}/jobs/${selectedJob.id}`);
  expect(jobDetailResponse.ok(), `GET ${apiURL}/jobs/${selectedJob.id} should succeed`).toBeTruthy();

  const jobDetail = (await jobDetailResponse.json()) as JobDetail;
  expect(jobDetail.id).toBe(selectedJob.id);
  expect(jobDetail.serviceType).toBe(selectedJob.serviceType);
  expect(jobDetail.status).toBeTruthy();
  expect(jobDetail.customer.fullName).toBeTruthy();
  expect(jobDetail.serviceLocation.label).toBeTruthy();

  await page.goto(`/customers/${selectedCustomer.id}`);

  const jobLink = page.getByRole('link', { name: selectedJob.serviceType }).and(page.locator(`a[href="/jobs/${selectedJob.id}"]`));
  await expect(jobLink).toBeVisible();

  await jobLink.click();
  await expect(page).toHaveURL(new RegExp(`/jobs/${selectedJob.id}$`));
  await expect(page.getByText(getJobStatusLabel(jobDetail.status), { exact: true })).toBeVisible();
  await expect(page.getByText(jobDetail.serviceType)).toBeVisible();
  await expect(page.getByText(jobDetail.customer.fullName)).toBeVisible();
  await expect(page.getByText(jobDetail.serviceLocation.label)).toBeVisible();
});
