import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { authenticateBrowserContext } from '../helpers/auth';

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
  _count: {
    photos: number;
  };
};

test('job detail renders completion evidence summary', async ({ context, page, request }) => {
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
  expect(Object.prototype.hasOwnProperty.call(detail, 'technicianNotes')).toBeTruthy();
  expect(Object.prototype.hasOwnProperty.call(detail, '_count')).toBeTruthy();
  expect(typeof detail._count.photos).toBe('number');

  await page.goto(`/jobs/${job.id}`);

  await expect(page.getByText('สรุปหลักฐานงานช่าง')).toBeVisible();
  await expect(page.getByText('รายการตรวจงานยังไม่ได้ถูกบันทึกลงระบบ')).toBeVisible();

  if (detail.technicianNotes?.trim()) {
    await expect(page.getByText('มีบันทึกช่างแล้ว')).toBeVisible();
  } else {
    await expect(page.getByText('ยังไม่มีบันทึกช่าง')).toBeVisible();
  }

  if (detail._count.photos > 0) {
    await expect(page.getByText(`มีรูปหน้างานแล้ว ${detail._count.photos} รูป`)).toBeVisible();
  } else {
    await expect(page.getByText('ยังไม่มีรูปหน้างาน')).toBeVisible();
  }

  await expect(page.getByText(getJobStatusLabel(detail.status), { exact: true })).toBeVisible();
  await expect(page.getByText(detail.serviceType)).toBeVisible();
  await expect(page.getByText(detail.customer.fullName)).toBeVisible();
  await expect(page.getByText(detail.serviceLocation.label)).toBeVisible();
});
