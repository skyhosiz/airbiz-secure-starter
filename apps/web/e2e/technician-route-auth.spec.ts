// RTE: Verifies technician web route authorization states for dispatcher read-only and technician ownership access.
// Boundary: UI authorization only; API status matrix is covered by technician-api-auth.spec.ts.
import { expect, test } from '@playwright/test';
import { authenticateApiRequest, authenticateBrowserContext, getTechnicianAuthCredentials } from './helpers/auth';
import { createIsolatedTechnicianJobFixture } from './helpers/test-fixtures';

type TechnicianOption = {
  id: string;
};

test('technician cannot open another technician workload route', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);

  const optionsResponse = await request.get(`${sample.apiURL}/jobs/form-options`);
  expect(optionsResponse.ok(), `GET ${sample.apiURL}/jobs/form-options should succeed`).toBeTruthy();

  const options = (await optionsResponse.json()) as { technicians: TechnicianOption[] };
  const otherTechnician = options.technicians.find((technician) => technician.id !== sample.technicianId);

  test.skip(!otherTechnician, 'Requires at least two technicians for cross-technician route coverage');
  if (!otherTechnician) {
    return;
  }

  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());

  await page.goto(`/technician/jobs/${otherTechnician.id}`);
  await expect(page.getByRole('heading', { name: 'Access denied' })).toBeVisible();
  await expect(page.getByText('This account cannot view this technician workload.')).toBeVisible();
});

test('technician own job detail shows mutation forms', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  const technicianIdentity = await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());
  expect(sample.technicianId).toBe(technicianIdentity.id);

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  await expect(page.getByTestId('technician-status-submit')).toBeVisible();
  await expect(page.getByTestId('technician-notes-submit')).toBeVisible();
  await expect(page.getByTestId('technician-photo-submit')).toBeVisible();
});

test('dispatcher can open technician job detail without mutation forms', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  await authenticateApiRequest(request);
  await authenticateBrowserContext(request, context);

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  await expect(page.getByText('Access denied')).toHaveCount(0);
  await expect(page.getByTestId('technician-status-submit')).toHaveCount(0);
  await expect(page.getByTestId('technician-notes-submit')).toHaveCount(0);
  await expect(page.getByTestId('technician-photo-submit')).toHaveCount(0);
});
