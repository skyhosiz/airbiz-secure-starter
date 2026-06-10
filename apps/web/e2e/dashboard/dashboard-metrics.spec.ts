import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { authenticateBrowserContext } from '../helpers/auth';

type DashboardJob = {
  id?: string;
  serviceType?: string;
  status?: string;
  technician?: {
    fullName?: string;
  } | null;
};

type DashboardSummary = {
  totalJobs: number;
  byStatus: Record<string, number>;
  activeJobCount: number;
  unassignedJobCount: number;
  activeJobs: DashboardJob[];
  unassignedJobs: DashboardJob[];
  recentJobs: DashboardJob[];
};

const TRACKED_STATUSES = ['EN_ROUTE', 'COMPLETED', 'CANCELLED'] as const;

test('dashboard renders advanced operational metrics', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const summaryResponse = await request.get(`${apiURL}/jobs/dashboard-summary`);
  expect(summaryResponse.ok(), `GET ${apiURL}/jobs/dashboard-summary should succeed`).toBeTruthy();

  const summary = (await summaryResponse.json()) as DashboardSummary;
  expect(summary.totalJobs).toBeGreaterThanOrEqual(0);
  expect(summary.activeJobCount).toBeGreaterThanOrEqual(0);
  expect(summary.unassignedJobCount).toBeGreaterThanOrEqual(0);
  expect(Array.isArray(summary.activeJobs), 'dashboard summary should include bounded active jobs').toBeTruthy();
  expect(Array.isArray(summary.unassignedJobs), 'dashboard summary should include bounded unassigned jobs').toBeTruthy();
  expect(Array.isArray(summary.recentJobs), 'dashboard summary should include bounded recent jobs').toBeTruthy();
  expect(summary.activeJobs.length).toBeLessThanOrEqual(10);
  expect(summary.unassignedJobs.length).toBeLessThanOrEqual(10);
  expect(summary.recentJobs.length).toBeLessThanOrEqual(5);

  for (const job of [...summary.activeJobs, ...summary.unassignedJobs, ...summary.recentJobs]) {
    expect(job.id, 'bounded dashboard job should include id').toBeTruthy();
    expect(job.serviceType, 'bounded dashboard job should include service type').toBeTruthy();
    expect(job.status, 'bounded dashboard job should include status').toBeTruthy();
  }

  await page.goto('/dashboard');

  const nextActions = page.getByTestId('dashboard-next-actions');
  await expect(nextActions).toBeVisible();
  await expect(nextActions.getByRole('heading', { name: 'สิ่งที่ควรตรวจต่อ' })).toBeVisible();
  await expect(nextActions.getByRole('link', { name: 'ดูงานทั้งหมดและงานที่กำลังดำเนินการ' })).toBeVisible();
  await expect(nextActions.getByRole('link', { name: 'ตรวจงานที่ยังไม่ระบุช่าง' })).toBeVisible();
  await expect(nextActions.getByRole('link', { name: 'เปิดคิวตรวจหลักฐานชำระเงิน' })).toBeVisible();
  await expect(nextActions.getByRole('link', { name: 'ดูใบแจ้งหนี้และสถานะชำระเงิน' })).toBeVisible();
  await expect(nextActions.getByRole('link', { name: 'ดูรายงานสรุปงานบริการ' })).toBeVisible();
  await expect(nextActions).toContainText('การตรวจหลักฐานชำระเงินยังเป็นการตัดสินใจของพนักงาน');
  await expect(nextActions).toContainText('ตรวจสลิปและเลขอ้างอิงก่อน Verify หรือ Reject');

  for (const status of TRACKED_STATUSES) {
    const expectedCount = summary.byStatus[status].toString();
    const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: getJobStatusLabel(status) });

    await expect(metricCard).toBeVisible();
    await expect(metricCard.locator('.summary-card__value')).toHaveText(expectedCount);
  }

  await expect(page.getByRole('heading', { name: 'งานที่กำลังดำเนินการ' })).toBeVisible();
  await expect(page.getByText('นับจาก dashboard summary เฉพาะสถานะ กำลังเดินทาง และ กำลังทำงาน')).toBeVisible();

  if (summary.activeJobCount === 0) {
    await expect(page.getByText('ยังไม่มีงานสถานะ กำลังเดินทาง และ กำลังทำงาน')).toBeVisible();
  } else {
    const activeSection = page.locator('.card').filter({ hasText: 'งานที่กำลังดำเนินการ' });

    await expect(activeSection.getByText('กำลังเดินทาง').or(activeSection.getByText('กำลังทำงาน')).first()).toBeVisible();
  }

  const unassignedSection = page
    .locator('.card')
    .filter({ has: page.getByRole('heading', { name: 'งานที่ยังไม่ระบุช่าง' }) });
  await expect(unassignedSection).toBeVisible();
  await expect(page.getByText('นับจาก dashboard summary เฉพาะงานที่ยังไม่มีช่าง')).toBeVisible();

  if (summary.unassignedJobCount === 0) {
    await expect(page.getByText('งานทั้งหมดมีช่างแล้ว')).toBeVisible();
  } else {
    await expect(unassignedSection.getByRole('link').first()).toBeVisible();
  }
});
