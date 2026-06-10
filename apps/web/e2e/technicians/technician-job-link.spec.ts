import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { authenticateApiRequest, authenticateBrowserContext } from '../helpers/auth';

type TechnicianOption = {
  id: string;
};

type TechnicianJobListItem = {
  id: string;
  status: string;
  serviceType: string;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
  technician: {
    fullName: string;
  };
};

type TechnicianJobDetail = {
  id: string;
  status: string;
  serviceType: string;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
  technician: {
    fullName: string;
  };
};

test('technician jobs page job link opens readonly technician job detail', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateApiRequest(request);
  await authenticateBrowserContext(request, context);

  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.ok(), `GET ${apiURL}/jobs/form-options should succeed`).toBeTruthy();

  const options = (await optionsResponse.json()) as { technicians: TechnicianOption[] };
  let sample: { technicianId: string; job: TechnicianJobListItem } | null = null;

  for (const technician of options.technicians) {
    const jobsResponse = await request.get(`${apiURL}/jobs/technician/${technician.id}`);
    expect(jobsResponse.ok(), `GET ${apiURL}/jobs/technician/${technician.id} should succeed`).toBeTruthy();

    const jobs = (await jobsResponse.json()) as TechnicianJobListItem[];
    expect(Array.isArray(jobs), 'GET /jobs/technician/:technicianId should return an array').toBeTruthy();

    const job = jobs.find((candidate) => candidate.id && candidate.serviceType);
    if (job) {
      sample = { technicianId: technician.id, job };
      break;
    }
  }

  test.skip(!sample, 'Requires at least one technician with one assigned job');
  if (!sample) {
    return;
  }

  const detailResponse = await request.get(`${apiURL}/jobs/technician/${sample.technicianId}/${sample.job.id}`);
  expect(detailResponse.ok(), `GET ${apiURL}/jobs/technician/${sample.technicianId}/${sample.job.id} should succeed`).toBeTruthy();

  const detail = (await detailResponse.json()) as TechnicianJobDetail;
  expect(detail.id).toBe(sample.job.id);
  expect(detail.serviceType).toBe(sample.job.serviceType);
  expect(detail.status).toBe(sample.job.status);
  expect(detail.customer.fullName).toBe(sample.job.customer.fullName);
  expect(detail.serviceLocation.label).toBe(sample.job.serviceLocation.label);
  expect(detail.technician.fullName).toBe(sample.job.technician.fullName);

  await page.goto(`/technician/jobs/${sample.technicianId}`);

  const jobLink = page.locator(`a[href="/technician/jobs/${sample.technicianId}/${sample.job.id}"]`, { hasText: sample.job.serviceType }).first();
  await expect(jobLink).toBeVisible();

  await jobLink.click();
  await expect(page).toHaveURL(new RegExp(`/technician/jobs/${sample.technicianId}/${sample.job.id}$`));
  await expect(page.getByRole('definition').filter({ hasText: getJobStatusLabel(detail.status) })).toBeVisible();
  await expect(page.getByText(detail.serviceType)).toBeVisible();
  await expect(page.getByText(detail.customer.fullName)).toBeVisible();
  await expect(page.getByText(detail.serviceLocation.label)).toBeVisible();
  await expect(page.getByText(detail.technician.fullName)).toBeVisible();
  await expect(page.getByTestId('technician-status-submit')).toHaveCount(0);
  await expect(page.getByTestId('technician-notes-submit')).toHaveCount(0);
  await expect(page.getByTestId('technician-photo-submit')).toHaveCount(0);
});
