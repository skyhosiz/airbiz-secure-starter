import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from '../helpers/auth';

type JobListItem = {
  status?: string;
  technician?: {
    fullName?: string;
  } | null;
};

const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

function countJobsByStatus(jobs: JobListItem[], status: string) {
  return jobs.filter((job) => job.status === status).length;
}

test('jobs page renders readonly operational summary metrics', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const jobsResponse = await request.get(`${apiURL}/jobs`);
  expect(jobsResponse.ok(), `GET ${apiURL}/jobs should succeed`).toBeTruthy();

  const jobs = (await jobsResponse.json()) as JobListItem[];
  expect(Array.isArray(jobs), 'GET /jobs should return an array').toBeTruthy();

  for (const job of jobs) {
    expect(Object.prototype.hasOwnProperty.call(job, 'status'), 'each job should include status').toBeTruthy();
    expect(Object.prototype.hasOwnProperty.call(job, 'technician'), 'each job should include technician').toBeTruthy();
  }

  const expectedMetrics = [
    { title: 'งานทั้งหมด', value: jobs.length },
    ...JOB_STATUSES.map((status) => ({ title: status, value: countJobsByStatus(jobs, status) })),
    { title: 'ยังไม่ระบุช่าง', value: jobs.filter((job) => !job.technician).length },
  ];

  await page.goto('/jobs');

  for (const metric of expectedMetrics) {
    const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: metric.title });

    await expect(metricCard).toBeVisible();
    await expect(metricCard.locator('.summary-card__value')).toHaveText(metric.value.toString());
  }
});
