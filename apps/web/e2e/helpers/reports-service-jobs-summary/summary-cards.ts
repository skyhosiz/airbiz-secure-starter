// RTE: UI behavior cases for service jobs summary report E2E.
// Boundary: verifies existing rendered report UI only; no product UI changes.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { getJobStatusLabel } from '../../../app/shared/job-status';
import { authenticateBrowserContext } from '../auth';
import { expectBaseSummary } from './assertions';
import { getServiceJobsSummary } from './requests';
import { getReportsServiceJobsSummaryFixtureOrFail } from './state';
import type { ServiceJobsSummary } from './types';

function shortJobReference(id: string) {
  return id.slice(-8);
}

async function expectMetricCard(page: Page, title: string, value: number) {
  const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: title });
  await expect(metricCard).toBeVisible();
  await expect(metricCard.locator('.summary-card__value')).toHaveText(value.toString());
}

export async function renderDispatcherServiceJobsSummaryCards(
  context: BrowserContext,
  page: Page,
  request: APIRequestContext,
) {
  const fixture = getReportsServiceJobsSummaryFixtureOrFail();
  await authenticateBrowserContext(request, context, fixture.dispatcherCredentials);

  const response = await getServiceJobsSummary(request);
  expect(response.status()).toBe(200);
  const summary = (await response.json()) as ServiceJobsSummary;
  expectBaseSummary(summary);
  const scheduledLabel = getJobStatusLabel('SCHEDULED');
  const completedLabel = getJobStatusLabel('COMPLETED');
  const cancelledLabel = getJobStatusLabel('CANCELLED');

  await page.goto('/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12');
  await expect(page.getByRole('heading', { name: 'Service Jobs Summary' })).toBeVisible();
  await expect(page.getByText(`Branch scope: ${fixture.branchId}`)).toBeVisible();
  const nextActions = page.getByTestId('service-jobs-report-next-actions');
  await expect(nextActions).toBeVisible();
  await expect(nextActions).toContainText(scheduledLabel);
  await expect(nextActions).toContainText('ตรวจงานที่ยังไม่ระบุช่าง');
  await expect(nextActions).toContainText(`${completedLabel}เป็นสถานะงาน ไม่ใช่หลักฐานการชำระเงิน`);
  await expect(nextActions).toContainText('ตรวจชำระเงินผ่านหน้าใบแจ้งหนี้หรือคิวตรวจหลักฐานชำระเงินเท่านั้น');
  await expect(page.getByRole('heading', { name: 'Service job drilldown' })).toBeVisible();
  await expect(page.getByText('Drilldown shows up to the first 50 matching jobs')).toBeVisible();

  for (const metric of [
    { title: 'งานทั้งหมด', value: summary.totalJobs },
    { title: scheduledLabel, value: summary.byStatus.SCHEDULED },
    { title: completedLabel, value: summary.byStatus.COMPLETED },
    { title: cancelledLabel, value: summary.byStatus.CANCELLED },
    { title: 'ยังไม่ระบุช่าง', value: summary.unassignedJobs },
  ]) {
    await expectMetricCard(page, metric.title, metric.value);
  }

  await expect(page.getByRole('link', { name: shortJobReference(fixture.scheduledJobId) })).toHaveAttribute(
    'href',
    `/jobs/${fixture.scheduledJobId}`,
  );
  await expect(page.getByText(shortJobReference(fixture.completedJobId))).toBeVisible();
  await expect(page.getByText(shortJobReference(fixture.cancelledJobId))).toBeVisible();
  await expect(page.getByText(shortJobReference(fixture.branchBJobId))).toHaveCount(0);
  await expect(page.getByText('Unassigned')).toBeVisible();

  await page.goto('/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12&status=EN_ROUTE');
  await expect(page.getByText('ไม่พบงานในตัวกรองนี้ ลองปรับช่วงวันที่หรือสถานะเพื่อหางานที่ต้องตรวจต่อ')).toBeVisible();
}

export async function denyTechnicianServiceJobsSummaryUi(context: BrowserContext, page: Page, request: APIRequestContext) {
  const fixture = getReportsServiceJobsSummaryFixtureOrFail();
  await authenticateBrowserContext(request, context, fixture.technicianCredentials);

  await page.goto('/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12');
  await expect(page.getByRole('heading', { name: 'Service Jobs Summary' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงรายงาน' })).toBeVisible();
}
