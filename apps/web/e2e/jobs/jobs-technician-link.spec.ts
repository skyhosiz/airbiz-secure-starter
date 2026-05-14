import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from '../helpers/auth';

type JobListItem = {
  id: string;
  technicianId: string | null;
  technician: {
    fullName: string;
  } | null;
};

type TechnicianJobListItem = {
  id: string;
  serviceType: string;
  technician: {
    fullName: string;
  };
};

test('jobs page technician link opens readonly technician jobs page', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const jobsResponse = await request.get(`${apiURL}/jobs`);
  expect(jobsResponse.ok(), `GET ${apiURL}/jobs should succeed`).toBeTruthy();

  const jobs = (await jobsResponse.json()) as JobListItem[];
  const job = jobs.find((candidate) => candidate.technicianId && candidate.technician?.fullName);

  test.skip(!job?.technicianId || !job.technician, 'Requires at least one job with technician data');
  if (!job?.technicianId || !job.technician) {
    return;
  }

  const technicianJobsResponse = await request.get(`${apiURL}/jobs/technician/${job.technicianId}`);
  expect(technicianJobsResponse.ok(), `GET ${apiURL}/jobs/technician/${job.technicianId} should succeed`).toBeTruthy();

  const technicianJobs = (await technicianJobsResponse.json()) as TechnicianJobListItem[];
  expect(Array.isArray(technicianJobs), 'GET /jobs/technician/:technicianId should return an array').toBeTruthy();
  expect(technicianJobs.length).toBeGreaterThan(0);
  expect(technicianJobs.some((technicianJob) => technicianJob.id === job.id)).toBeTruthy();

  const technicianName = technicianJobs[0]?.technician.fullName ?? job.technician.fullName;
  expect(technicianName).toBe(job.technician.fullName);

  await page.goto('/jobs');

  const technicianLink = page.locator(`a[href="/technician/jobs/${job.technicianId}"]`, { hasText: job.technician.fullName }).first();
  await expect(technicianLink).toBeVisible();

  await technicianLink.click();
  await expect(page).toHaveURL(new RegExp(`/technician/jobs/${job.technicianId}$`));
  await expect(page.getByRole('heading', { name: new RegExp(technicianName) })).toBeVisible();
  await expect(page.locator(`a[href="/technician/jobs/${job.technicianId}/${job.id}"]`)).toBeVisible();
});
