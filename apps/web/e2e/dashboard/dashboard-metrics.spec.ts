import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from '../helpers/auth';

type DashboardJob = {
  status?: string;
  technician?: {
    fullName?: string;
  } | null;
};

const TRACKED_STATUSES = ['EN_ROUTE', 'COMPLETED', 'CANCELLED'] as const;

function countJobsByStatus(jobs: DashboardJob[], status: string) {
  return jobs.filter((job) => job.status === status).length;
}

test('dashboard renders advanced operational metrics', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const jobsResponse = await request.get(`${apiURL}/jobs`);
  expect(jobsResponse.ok(), `GET ${apiURL}/jobs should succeed`).toBeTruthy();

  const jobs = (await jobsResponse.json()) as DashboardJob[];
  expect(Array.isArray(jobs), 'GET /jobs should return an array').toBeTruthy();

  for (const job of jobs) {
    expect(Object.prototype.hasOwnProperty.call(job, 'status'), 'each dashboard job should include status').toBeTruthy();
  }

  const activeJobCount = jobs.filter((job) => job.status === 'EN_ROUTE' || job.status === 'IN_PROGRESS').length;
  const unassignedJobCount = jobs.filter((job) => !job.technician).length;

  await page.goto('/dashboard');

  for (const status of TRACKED_STATUSES) {
    const expectedCount = countJobsByStatus(jobs, status).toString();
    const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: status });

    await expect(metricCard).toBeVisible();
    await expect(metricCard.locator('.summary-card__value')).toHaveText(expectedCount);
  }

  await expect(page.getByRole('heading', { name: 'งานที่กำลังดำเนินการ' })).toBeVisible();
  await expect(page.getByText('นับเฉพาะงานสถานะ EN_ROUTE และ IN_PROGRESS จาก GET /jobs เท่านั้น')).toBeVisible();

  if (activeJobCount === 0) {
    await expect(page.getByText('ยังไม่มีงานสถานะ EN_ROUTE หรือ IN_PROGRESS')).toBeVisible();
  } else {
    const activeSection = page.locator('.card').filter({ hasText: 'งานที่กำลังดำเนินการ' });

    await expect(activeSection.getByText('EN_ROUTE').or(activeSection.getByText('IN_PROGRESS')).first()).toBeVisible();
  }

  const unassignedSection = page.locator('.card').filter({ hasText: 'งานที่ยังไม่ระบุช่าง' });
  await expect(unassignedSection).toBeVisible();
  await expect(page.getByText('นับเฉพาะงานที่ยังไม่มีช่างจาก GET /jobs เท่านั้น')).toBeVisible();

  if (unassignedJobCount === 0) {
    await expect(page.getByText('งานทั้งหมดมีช่างแล้ว')).toBeVisible();
  } else {
    await expect(unassignedSection.getByRole('link').first()).toBeVisible();
  }
});
