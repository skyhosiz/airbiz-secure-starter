import { expect, test } from '@playwright/test';
import { authenticateApiRequest, authenticateBrowserContext } from './helpers/auth';

const IMAGE_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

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
  photos?: JobPhoto[];
};

test('technician job detail renders protected photo view route', async ({ context, page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  await authenticateApiRequest(request);
  await authenticateBrowserContext(request, context);

  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.ok(), `GET ${apiURL}/jobs/form-options should succeed`).toBeTruthy();

  const options = (await optionsResponse.json()) as { technicians: TechnicianOption[] };
  let sample: { technicianId: string; jobId: string; photo: JobPhoto; filePath: string } | null = null;

  for (const technician of options.technicians) {
    const jobsResponse = await request.get(`${apiURL}/jobs/technician/${technician.id}`);
    expect(jobsResponse.ok(), `GET ${apiURL}/jobs/technician/${technician.id} should succeed`).toBeTruthy();

    const jobs = (await jobsResponse.json()) as JobListItem[];

    for (const job of jobs) {
      const detailResponse = await request.get(`${apiURL}/jobs/technician/${technician.id}/${job.id}`);
      expect(
        detailResponse.ok(),
        `GET ${apiURL}/jobs/technician/${technician.id}/${job.id} should succeed`,
      ).toBeTruthy();

      const detail = (await detailResponse.json()) as JobDetail;
      const photo = detail.photos?.[0];

      if (!photo) {
        continue;
      }

      const filePath = `/jobs/technician/${technician.id}/${job.id}/photos/${photo.id}/file`;
      const fileResponse = await request.get(`${apiURL}${filePath}`);

      if (!fileResponse.ok()) {
        continue;
      }

      const contentType = fileResponse.headers()['content-type'];

      if (!contentType || !IMAGE_CONTENT_TYPES.some((imageType) => contentType.includes(imageType))) {
        continue;
      }

      sample = { technicianId: technician.id, jobId: job.id, photo, filePath };
      break;
    }

    if (sample) {
      break;
    }
  }

  test.skip(!sample, 'ต้องมี technician/job/photo ที่เปิดไฟล์ผ่าน dev-only protected route ได้ก่อนรัน E2E นี้');
  if (!sample) {
    return;
  }

  const fileResponse = await request.get(`${apiURL}${sample.filePath}`);
  expect(fileResponse.status()).toBe(200);

  const contentType = fileResponse.headers()['content-type'];
  expect(contentType).toBeTruthy();
  expect(IMAGE_CONTENT_TYPES.some((imageType) => contentType?.includes(imageType))).toBeTruthy();

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);

  const photoImage = page.locator(`img[src="${apiURL}${sample.filePath}"]`);
  await expect(photoImage).toBeVisible();
  await expect(page.getByText(sample.photo.objectKey)).toBeVisible();
  await expect(page.getByText(sample.photo.photoType).first()).toBeVisible();
});
