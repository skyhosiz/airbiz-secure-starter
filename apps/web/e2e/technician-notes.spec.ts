import { expect, test } from '@playwright/test';

type TechnicianOption = {
  id: string;
};

type JobListItem = {
  id: string;
};

type JobDetail = {
  technicianNotes: string | null;
};

test('technician can update notes from job detail', async ({ page, request }) => {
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

  const nextNotes = `E2E technician note ${Date.now()}`;

  const resetResponse = await request.patch(`${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/notes`, {
    data: { technicianNotes: '' },
  });
  expect(resetResponse.ok(), `PATCH ${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/notes should reset notes`).toBeTruthy();

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  const notesTextarea = page.getByTestId('technician-notes-textarea');
  await expect(notesTextarea).toHaveValue('');
  await notesTextarea.fill(nextNotes);
  await expect(notesTextarea).toHaveValue(nextNotes);

  const updateResponsePromise = page.waitForResponse(
    (response) =>
      response.url() === `${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/notes` &&
      response.request().method() === 'PATCH',
  );
  await page.getByTestId('technician-notes-submit').click();

  const updateResponse = await updateResponsePromise;
  expect(updateResponse.ok(), `PATCH ${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/notes should succeed`).toBeTruthy();

  await expect(page.getByText(nextNotes)).toBeVisible();

  const detailResponse = await request.get(`${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}`);
  expect(detailResponse.ok(), `GET ${apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId} should succeed`).toBeTruthy();

  const detail = (await detailResponse.json()) as JobDetail;
  expect(detail.technicianNotes).toBe(nextNotes);
});
