import { expect, test } from '@playwright/test';
import { createIsolatedTechnicianJobFixture, type JobStatus } from '../helpers/test-fixtures';
import { addAuthSessionToBrowserContext, createAuthSession, getTechnicianAuthCredentials } from '../helpers/auth';
import { hasApiPath } from '../helpers/api-path';

type JobDetail = {
  status: JobStatus;
};

function getNextStatus(currentStatus: JobStatus): JobStatus {
  return currentStatus === 'IN_PROGRESS' ? 'EN_ROUTE' : 'IN_PROGRESS';
}

test('technician can update status from job detail', async ({ context, page, request }) => {
  await new Promise((resolve) => {
    setTimeout(resolve, 1000);
  });
  const technicianSession = await createAuthSession(request, getTechnicianAuthCredentials());
  const sample = await createIsolatedTechnicianJobFixture(request);
  await addAuthSessionToBrowserContext(context, technicianSession);
  const nextStatus = getNextStatus(sample.status);
  expect(nextStatus).not.toBe(sample.status);

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  await page.getByTestId('technician-status-select').selectOption(nextStatus);
  const updateResponsePromise = page.waitForResponse(
    (response) =>
      hasApiPath(response, `/jobs/technician/${sample.technicianId}/${sample.jobId}/status`) &&
      response.request().method() === 'PATCH',
  );
  await page.getByTestId('technician-status-submit').click();

  const updateResponse = await updateResponsePromise;
  expect(
    updateResponse.ok(),
    `PATCH ${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/status should succeed`,
  ).toBeTruthy();

  await expect(page.getByTestId('technician-status-select')).toHaveValue(nextStatus);

  const detailResponse = await request.get(`${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}`);
  expect(
    detailResponse.ok(),
    `GET ${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId} should succeed`,
  ).toBeTruthy();

  const detail = (await detailResponse.json()) as JobDetail;
  expect(detail.status).toBe(nextStatus);
});
