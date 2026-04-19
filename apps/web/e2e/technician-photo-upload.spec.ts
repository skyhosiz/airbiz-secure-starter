import { expect, test } from '@playwright/test';

type TechnicianOption = {
  id: string;
};

type JobListItem = {
  id: string;
};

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

test('technician can upload a job photo from job detail', async ({ page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.ok(), `GET ${apiURL}/jobs/form-options should succeed`).toBeTruthy();

  const options = (await optionsResponse.json()) as { technicians: TechnicianOption[] };
  let sample: { technicianId: string; jobId: string } | null = null;

  for (const technician of options.technicians) {
    const jobsResponse = await request.get(`${apiURL}/jobs/technician/${technician.id}`);
    expect(jobsResponse.ok(), `GET ${apiURL}/jobs/technician/${technician.id} should succeed`).toBeTruthy();

    const jobs = (await jobsResponse.json()) as JobListItem[];
    const job = jobs[0];
    if (job) {
      sample = { technicianId: technician.id, jobId: job.id };
      break;
    }
  }

  test.skip(!sample, 'ต้องมี technician อย่างน้อย 1 คนที่มี job ก่อนรัน E2E นี้');
  if (!sample) {
    return;
  }

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  await page.getByTestId('technician-photo-type-select').selectOption('ISSUE');
  await page.getByTestId('technician-photo-file-input').setInputFiles({
    name: `e2e-photo-${Date.now()}.png`,
    mimeType: 'image/png',
    buffer: ONE_PIXEL_PNG,
  });
  await page.getByTestId('technician-photo-submit').click();

  await expect(page.getByText('บันทึกรูป ISSUE แล้ว')).toBeVisible();

  const detailResponse = await request.get(`${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}`);
  expect(detailResponse.ok(), `GET ${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId} should succeed`).toBeTruthy();

  const detail = (await detailResponse.json()) as JobDetail;
  const uploadedPhoto = detail.photos.find((photo) => photo.photoType === 'ISSUE');

  expect(uploadedPhoto, 'detail should include uploaded ISSUE photo metadata').toBeTruthy();

  if (!uploadedPhoto) {
    return;
  }

  await expect(page.getByText(uploadedPhoto.objectKey)).toBeVisible();
  await expect(page.getByText(uploadedPhoto.photoType).first()).toBeVisible();
});
