import { expect, test } from '@playwright/test';
import { createIsolatedTechnicianJobFixture } from '../helpers/test-fixtures';
import { authenticateBrowserContext, getTechnicianAuthCredentials } from '../helpers/auth';
import { hasApiPath } from '../helpers/api-path';

type JobDetail = {
  technicianNotes: string | null;
};

test('technician can update notes from job detail', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());
  const nextNotes = `E2E technician note ${Date.now()}`;

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  const notesTextarea = page.getByTestId('technician-notes-textarea');
  await expect(notesTextarea).toHaveValue('');
  await notesTextarea.fill(nextNotes);
  await expect(notesTextarea).toHaveValue(nextNotes);

  const updateResponsePromise = page.waitForResponse(
    (response) =>
      hasApiPath(response, `/jobs/technician/${sample.technicianId}/${sample.jobId}/notes`) &&
      response.request().method() === 'PATCH',
  );
  await page.getByTestId('technician-notes-submit').click();

  const updateResponse = await updateResponsePromise;
  expect(
    updateResponse.ok(),
    `PATCH ${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/notes should succeed`,
  ).toBeTruthy();

  await expect(page.getByText(nextNotes)).toBeVisible();

  const detailResponse = await request.get(`${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}`);
  expect(
    detailResponse.ok(),
    `GET ${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId} should succeed`,
  ).toBeTruthy();

  const detail = (await detailResponse.json()) as JobDetail;
  expect(detail.technicianNotes).toBe(nextNotes);
});
