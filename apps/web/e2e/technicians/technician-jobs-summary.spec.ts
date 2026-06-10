import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { authenticateApiRequest, authenticateBrowserContext } from '../helpers/auth';

type TechnicianOption = {
  id: string;
};

type TechnicianJobListItem = {
  status?: string;
};

const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

function countJobsByStatus(jobs: TechnicianJobListItem[], status: string) {
  return jobs.filter((job) => job.status === status).length;
}

test('technician jobs page renders readonly operational summary metrics', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateApiRequest(request);
  await authenticateBrowserContext(request, context);

  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.ok(), `GET ${apiURL}/jobs/form-options should succeed`).toBeTruthy();

  const options = (await optionsResponse.json()) as { technicians: TechnicianOption[] };
  const technician = options.technicians[0];

  test.skip(!technician, 'ต้องมี technician อย่างน้อย 1 คนก่อนรัน E2E นี้');
  if (!technician) {
    return;
  }

  const jobsResponse = await request.get(`${apiURL}/jobs/technician/${technician.id}`);
  expect(jobsResponse.ok(), `GET ${apiURL}/jobs/technician/${technician.id} should succeed`).toBeTruthy();

  const jobs = (await jobsResponse.json()) as TechnicianJobListItem[];
  expect(Array.isArray(jobs), 'GET /jobs/technician/:technicianId should return an array').toBeTruthy();

  for (const job of jobs) {
    expect(Object.prototype.hasOwnProperty.call(job, 'status'), 'each technician job should include status').toBeTruthy();
  }

  const expectedMetrics = [
    { title: 'งานทั้งหมด', value: jobs.length },
    ...JOB_STATUSES.map((status) => ({ title: getJobStatusLabel(status), value: countJobsByStatus(jobs, status) })),
  ];

  await page.goto(`/technician/jobs/${technician.id}`);

  for (const metric of expectedMetrics) {
    const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: metric.title });

    await expect(metricCard).toBeVisible();
    await expect(metricCard.locator('.summary-card__value')).toHaveText(metric.value.toString());
  }
});
