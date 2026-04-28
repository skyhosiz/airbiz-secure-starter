// RTE: Verifies dispatcher jobs API session and role gates from the web E2E harness.
// Boundary: API authorization checks only; does not cover technician ownership routes.
import { expect, test } from '@playwright/test';
import { authenticateApiRequest, getApiURL, getTechnicianAuthCredentials } from './helpers/auth';

type JobListItem = {
  id: string;
};

test('jobs API rejects unauthenticated dispatcher reads', async ({ request }) => {
  const apiURL = getApiURL();

  const listResponse = await request.get(`${apiURL}/jobs`);
  expect(listResponse.status()).toBe(401);

  const detailResponse = await request.get(`${apiURL}/jobs/not-a-real-job-id`);
  expect(detailResponse.status()).toBe(401);
});

test('jobs API rejects technician dispatcher reads', async ({ request }) => {
  const apiURL = getApiURL();
  await authenticateApiRequest(request, getTechnicianAuthCredentials());

  const response = await request.get(`${apiURL}/jobs`);
  expect(response.status()).toBe(403);
});

test('jobs API allows dispatcher list and detail reads', async ({ request }) => {
  const apiURL = getApiURL();
  await authenticateApiRequest(request);

  const listResponse = await request.get(`${apiURL}/jobs`);
  expect(listResponse.status()).toBe(200);

  const jobs = (await listResponse.json()) as JobListItem[];
  const job = jobs.find((candidate) => candidate.id);

  test.skip(!job, 'Requires at least one job for dispatcher detail API auth coverage');
  if (!job) {
    return;
  }

  const detailResponse = await request.get(`${apiURL}/jobs/${job.id}`);
  expect(detailResponse.status()).toBe(200);
});
