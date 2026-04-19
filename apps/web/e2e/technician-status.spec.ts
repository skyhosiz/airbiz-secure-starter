import { expect, test } from '@playwright/test';

const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

type JobStatus = (typeof JOB_STATUSES)[number];

type TechnicianOption = {
  id: string;
};

type JobListItem = {
  id: string;
  status: JobStatus;
};

type JobDetail = {
  status: JobStatus;
};

function getNextStatus(currentStatus: JobStatus): JobStatus {
  return currentStatus === 'IN_PROGRESS' ? 'EN_ROUTE' : 'IN_PROGRESS';
}

test('technician can update status from job detail', async ({ page, request }) => {
  const apiURL = process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.ok(), `GET ${apiURL}/jobs/form-options should succeed`).toBeTruthy();

  const options = (await optionsResponse.json()) as { technicians: TechnicianOption[] };
  let sample: { technicianId: string; jobId: string; currentStatus: JobStatus } | null = null;

  for (const technician of options.technicians) {
    const jobsResponse = await request.get(`${apiURL}/jobs/technician/${technician.id}`);
    expect(jobsResponse.ok(), `GET ${apiURL}/jobs/technician/${technician.id} should succeed`).toBeTruthy();

    const jobs = (await jobsResponse.json()) as JobListItem[];
    const job = jobs.find((item) => JOB_STATUSES.includes(item.status));
    if (job) {
      sample = { technicianId: technician.id, jobId: job.id, currentStatus: job.status };
      break;
    }
  }

  test.skip(!sample, 'ต้องมี technician อย่างน้อย 1 คนที่มี job ก่อนรัน E2E นี้');
  if (!sample) {
    return;
  }

  const nextStatus = getNextStatus(sample.currentStatus);
  expect(nextStatus).not.toBe(sample.currentStatus);

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  await page.getByTestId('technician-status-select').selectOption(nextStatus);
  const updateResponsePromise = page.waitForResponse(
    (response) =>
      response.url() === `${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/status` &&
      response.request().method() === 'PATCH',
  );
  await page.getByTestId('technician-status-submit').click();

  const updateResponse = await updateResponsePromise;
  expect(updateResponse.ok(), `PATCH ${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/status should succeed`).toBeTruthy();

  await expect(page.getByTestId('technician-status-select')).toHaveValue(nextStatus);

  const detailResponse = await request.get(`${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}`);
  expect(detailResponse.ok(), `GET ${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId} should succeed`).toBeTruthy();

  const detail = (await detailResponse.json()) as JobDetail;
  expect(detail.status).toBe(nextStatus);
});
