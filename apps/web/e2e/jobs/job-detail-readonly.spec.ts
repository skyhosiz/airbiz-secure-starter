import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { authenticateApiRequest, authenticateBrowserContext } from '../helpers/auth';
import { createIsolatedTechnicianJobFixture } from '../helpers/test-fixtures';

type JobListItem = {
  id: string;
};

type JobDetail = {
  id: string;
  status: string;
  serviceType: string;
  technicianNotes: string | null;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
  technician: {
    fullName: string;
  } | null;
  _count: {
    photos: number;
  };
};

test('job detail renders readonly relation data', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateBrowserContext(request, context);

  const jobsResponse = await request.get(`${apiURL}/jobs`);
  expect(jobsResponse.ok(), `GET ${apiURL}/jobs should succeed`).toBeTruthy();

  const jobs = (await jobsResponse.json()) as JobListItem[];
  const job = jobs[0];

  test.skip(!job, 'ต้องมี job อย่างน้อย 1 งานก่อนรัน E2E นี้');
  if (!job) {
    return;
  }

  const detailResponse = await request.get(`${apiURL}/jobs/${job.id}`);
  expect(detailResponse.ok(), `GET ${apiURL}/jobs/${job.id} should succeed`).toBeTruthy();

  const detail = (await detailResponse.json()) as JobDetail;
  expect(detail.id).toBe(job.id);
  expect(typeof detail.status).toBe('string');
  expect(typeof detail.serviceType).toBe('string');
  expect(detail.customer.fullName).toBeTruthy();
  expect(detail.serviceLocation.label).toBeTruthy();
  expect(Object.prototype.hasOwnProperty.call(detail, 'technician')).toBeTruthy();
  expect(Object.prototype.hasOwnProperty.call(detail, 'technicianNotes')).toBeTruthy();
  expect(Object.prototype.hasOwnProperty.call(detail, '_count')).toBeTruthy();
  expect(typeof detail._count.photos).toBe('number');

  await page.goto(`/jobs/${job.id}`);

  await expect(page.getByText(getJobStatusLabel(detail.status), { exact: true })).toBeVisible();
  await expect(page.getByText(detail.serviceType)).toBeVisible();
  await expect(page.getByText(detail.customer.fullName)).toBeVisible();
  await expect(page.getByText(detail.serviceLocation.label)).toBeVisible();

  if (detail.technician?.fullName) {
    await expect(page.getByText(detail.technician.fullName, { exact: true })).toBeVisible();
  }

  await expect(page.getByText('สรุปหลักฐานงานช่าง')).toBeVisible();
});

test('completed job detail explains dispatcher operational next action without invoice access', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  await authenticateApiRequest(request);
  const updateResponse = await request.patch(`${sample.apiURL}/jobs/${sample.jobId}/status`, {
    data: { status: 'COMPLETED' },
  });
  expect(updateResponse.ok(), `PATCH ${sample.apiURL}/jobs/${sample.jobId}/status should complete fixture job`).toBeTruthy();
  await authenticateBrowserContext(request, context);

  await page.goto(`/jobs/${sample.jobId}`);

  const nextAction = page.getByTestId('job-operational-next-action');
  await expect(nextAction).toBeVisible();
  await expect(nextAction).toContainText('งานนี้ถูกทำเครื่องหมายเสร็จงานแล้ว');
  await expect(nextAction).toContainText('ตรวจทานสถานะงาน โน้ตช่าง และรูปหลักฐานหน้างานจากหน้านี้');
  await expect(nextAction).toContainText('การสร้างใบแจ้งหนี้ต้องให้ Owner หรือ Admin ดำเนินการ');
  await expect(nextAction).toContainText('สถานะเสร็จงานไม่ใช่หลักฐานการชำระเงิน');
  await expect(nextAction).toContainText('ไม่ใช่การตรวจรับจากลูกค้าหรือหน่วยงานภายนอก');
  await expect(nextAction).toContainText('การชำระเงินยังต้องผ่านใบแจ้งหนี้และ manual payment review');
  await expect(nextAction).not.toContainText('ชำระเงินแล้ว');
  await expect(nextAction).not.toContainText('ลูกค้าตรวจรับแล้ว');
});
