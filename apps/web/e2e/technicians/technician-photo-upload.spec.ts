import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { createIsolatedTechnicianJobFixture } from '../helpers/test-fixtures';
import { authenticateBrowserContext, getTechnicianAuthCredentials } from '../helpers/auth';

type JobPhoto = {
  id: string;
  objectKey: string;
  photoType: string;
};

type JobDetail = {
  photos: JobPhoto[];
};

const ONE_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);

test('technician can upload a job photo from job detail', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  const completedLabel = getJobStatusLabel('COMPLETED');
  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  await expect(page.getByText('เพิ่มรูปหลักฐานหน้างาน')).toBeVisible();
  await expect(page.getByText('ใช้รูปนี้เป็นหลักฐานประกอบงานก่อนปิดงาน')).toBeVisible();
  await expect(page.getByText('รองรับ JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB')).toBeVisible();
  await expect(page.getByText(`ยังไม่มีรูปหลักฐานหน้างาน แนะนำให้อัปโหลดรูปก่อนเลือก${completedLabel}`)).toBeVisible();

  await page.getByTestId('technician-photo-type-select').selectOption('ISSUE');
  await page.getByTestId('technician-photo-file-input').setInputFiles({
    name: `e2e-photo-${Date.now()}.png`,
    mimeType: 'image/png',
    buffer: ONE_PIXEL_PNG,
  });
  await page.getByTestId('technician-photo-submit').click();

  await expect(page.getByText('บันทึกรูปหลักฐานหน้างาน ISSUE แล้ว')).toBeVisible();

  const detailResponse = await request.get(`${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}`);
  expect(
    detailResponse.ok(),
    `GET ${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId} should succeed`,
  ).toBeTruthy();

  const detail = (await detailResponse.json()) as JobDetail;
  const uploadedPhoto = detail.photos.find((photo) => photo.photoType === 'ISSUE');

  expect(uploadedPhoto, 'detail should include uploaded ISSUE photo metadata').toBeTruthy();

  if (!uploadedPhoto) {
    return;
  }

  await expect(page.getByText(uploadedPhoto.objectKey)).toBeVisible();
  await expect(page.getByText('หลักฐาน ISSUE').first()).toBeVisible();
  await expect(page.getByText('บันทึกหลักฐานเมื่อ').first()).toBeVisible();
  await expect(page.getByText(uploadedPhoto.photoType).first()).toBeVisible();
});
