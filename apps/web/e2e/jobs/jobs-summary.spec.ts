import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { authenticateBrowserContext } from '../helpers/auth';

type JobListItem = {
  id: string;
  status?: string;
  technician?: {
    fullName?: string;
  } | null;
};

type JobsListSummary = {
  totalJobs: number;
  byStatus: Record<string, number>;
  unassignedJobCount: number;
  rowLimit: number;
  jobs: JobListItem[];
};

const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

function countJobsByStatus(jobs: JobListItem[], status: string) {
  return jobs.filter((job) => job.status === status).length;
}

test('jobs list summary rejects unauthenticated reads', async ({ request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  const response = await request.get(`${apiURL}/jobs/list-summary`);

  expect(response.status()).toBe(401);
});

test('jobs page renders readonly operational summary metrics', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const jobsResponse = await request.get(`${apiURL}/jobs`);
  expect(jobsResponse.ok(), `GET ${apiURL}/jobs should succeed`).toBeTruthy();

  const jobs = (await jobsResponse.json()) as JobListItem[];
  expect(Array.isArray(jobs), 'GET /jobs should return an array').toBeTruthy();

  const summaryResponse = await request.get(`${apiURL}/jobs/list-summary`);
  expect(summaryResponse.ok(), `GET ${apiURL}/jobs/list-summary should succeed`).toBeTruthy();

  const summary = (await summaryResponse.json()) as JobsListSummary;
  expect(summary.totalJobs).toBe(jobs.length);
  expect(summary.rowLimit).toBe(50);
  expect(summary.jobs.length).toBeLessThanOrEqual(50);
  const fullJobIds = new Set(jobs.map((job) => job.id));
  expect(summary.jobs.every((job) => fullJobIds.has(job.id)), 'summary rows must be capped from same-branch jobs').toBeTruthy();

  for (const job of jobs) {
    expect(Object.prototype.hasOwnProperty.call(job, 'status'), 'each job should include status').toBeTruthy();
    expect(Object.prototype.hasOwnProperty.call(job, 'technician'), 'each job should include technician').toBeTruthy();
  }

  const expectedMetrics = [
    { title: 'งานทั้งหมด', value: summary.totalJobs },
    ...JOB_STATUSES.map((status) => ({ title: getJobStatusLabel(status), value: summary.byStatus[status] ?? 0 })),
    { title: 'ยังไม่ระบุช่าง', value: summary.unassignedJobCount },
  ];

  for (const status of JOB_STATUSES) {
    expect(summary.byStatus[status] ?? 0).toBe(countJobsByStatus(jobs, status));
  }
  expect(summary.unassignedJobCount).toBe(jobs.filter((job) => !job.technician).length);

  await page.goto('/jobs');
  await expect(page.getByText('ตารางแสดงงานสูงสุด 50 รายการแรก')).toBeVisible();

  for (const metric of expectedMetrics) {
    const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: metric.title });

    await expect(metricCard).toBeVisible();
    await expect(metricCard.locator('.summary-card__value')).toHaveText(metric.value.toString());
  }
});
