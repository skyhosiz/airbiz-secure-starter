// RTE: Verifies technician workflow API session, role, and ownership gates.
// Boundary: API authorization checks only; UI read-only behavior is covered by technician route specs.
import { expect, test } from '@playwright/test';
import { authenticateApiRequest, getApiURL, getTechnicianAuthCredentials } from '../helpers/auth';
import {
  createIsolatedTechnicianJobFixture,
  createSecondaryTechnicianFixture,
  deleteSecondaryTechnicianFixture,
  type JobStatus,
  type SecondaryTechnicianFixture,
} from '../helpers/test-fixtures';

const NEXT_STATUS: JobStatus = 'IN_PROGRESS';

let secondaryTechnicianFixture: SecondaryTechnicianFixture | null = null;

test.afterAll(async () => {
  await deleteSecondaryTechnicianFixture(secondaryTechnicianFixture);
});

test('technician workflow API rejects unauthenticated reads', async ({ request }) => {
  const apiURL = getApiURL();

  const response = await request.get(`${apiURL}/jobs/technician/not-a-real-technician-id`);
  expect(response.status()).toBe(401);
});

test('dispatcher can read technician workflow but cannot mutate it', async ({ request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  await authenticateApiRequest(request);

  const listResponse = await request.get(`${sample.apiURL}/jobs/technician/${sample.technicianId}`);
  expect(listResponse.status()).toBe(200);

  const detailResponse = await request.get(`${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}`);
  expect(detailResponse.status()).toBe(200);

  const mutationResponse = await request.patch(`${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/status`, {
    data: { status: NEXT_STATUS },
  });
  expect(mutationResponse.status()).toBe(403);
});

test('technician can read and mutate only own technician workflow', async ({ request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  const technicianIdentity = await authenticateApiRequest(request, getTechnicianAuthCredentials());
  expect(sample.technicianId).toBe(technicianIdentity.id);

  const listResponse = await request.get(`${sample.apiURL}/jobs/technician/${sample.technicianId}`);
  expect(listResponse.status()).toBe(200);

  const detailResponse = await request.get(`${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}`);
  expect(detailResponse.status()).toBe(200);

  const mutationResponse = await request.patch(`${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/status`, {
    data: { status: NEXT_STATUS },
  });
  expect(mutationResponse.status()).toBe(200);
});

test('technician receives 403 for another technician workflow', async ({ request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  secondaryTechnicianFixture = await createSecondaryTechnicianFixture(sample.branchId);
  expect(secondaryTechnicianFixture.branchId).toBe(sample.branchId);
  expect(secondaryTechnicianFixture.userId).not.toBe(sample.technicianId);

  await authenticateApiRequest(request, getTechnicianAuthCredentials());

  const readResponse = await request.get(`${sample.apiURL}/jobs/technician/${secondaryTechnicianFixture.userId}`);
  expect(readResponse.status()).toBe(403);

  const mutationResponse = await request.patch(
    `${sample.apiURL}/jobs/technician/${secondaryTechnicianFixture.userId}/${sample.jobId}/status`,
    {
      data: { status: NEXT_STATUS },
    },
  );
  expect(mutationResponse.status()).toBe(403);
});
