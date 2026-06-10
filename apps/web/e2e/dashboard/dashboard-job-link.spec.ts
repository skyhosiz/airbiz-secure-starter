import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { authenticateBrowserContext } from '../helpers/auth';

type DashboardJobListItem = {
  id: string;
  serviceType: string;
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

test('dashboard job link opens readonly job detail', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const jobsResponse = await request.get(`${apiURL}/jobs`);
  expect(jobsResponse.ok(), `GET ${apiURL}/jobs should succeed`).toBeTruthy();

  const jobs = (await jobsResponse.json()) as DashboardJobListItem[];
  expect(Array.isArray(jobs), 'GET /jobs should return an array').toBeTruthy();

  const job = jobs.find((candidate) => candidate.id && candidate.serviceType);

  test.skip(!job, 'Requires at least one job with service type');
  if (!job) {
    return;
  }

  const detailResponse = await request.get(`${apiURL}/jobs/${job.id}`);
  expect(detailResponse.ok(), `GET ${apiURL}/jobs/${job.id} should succeed`).toBeTruthy();

  const detail = (await detailResponse.json()) as JobDetail;
  expect(detail.id).toBe(job.id);
  expect(detail.serviceType).toBe(job.serviceType);
  expect(detail.status).toBeTruthy();
  expect(detail.customer.fullName).toBeTruthy();
  expect(detail.serviceLocation.label).toBeTruthy();

  await page.goto('/dashboard');

  const jobLink = page.locator(`a[href="/jobs/${job.id}"]`, { hasText: job.serviceType }).first();
  await expect(jobLink).toBeVisible();

  await jobLink.click();
  await expect(page).toHaveURL(new RegExp(`/jobs/${job.id}$`));
  await expect(page.getByText(getJobStatusLabel(detail.status), { exact: true })).toBeVisible();
  await expect(page.getByText(detail.serviceType)).toBeVisible();
  await expect(page.getByText(detail.customer.fullName)).toBeVisible();
  await expect(page.getByText(detail.serviceLocation.label)).toBeVisible();
});
