// RTE: Verifies dispatcher jobs API session and role gates from the web E2E harness.
// Boundary: API authorization checks only; does not cover technician ownership routes.
import { expect, test } from '@playwright/test';
import { authenticateApiRequest, getApiURL, getTechnicianAuthCredentials } from './helpers/auth';
import { createIsolatedCustomerFixture } from './helpers/test-fixtures';

type JobListItem = {
  id: string;
  branchId: string;
};

type JobFormOptions = {
  customers: Array<{ id: string; branchId: string }>;
  serviceLocations: Array<{ id: string; customerId: string }>;
  airconUnits: Array<{ id: string; customerId: string; serviceLocationId: string }>;
  technicians: Array<{ id: string; fullName: string }>;
};

type CreatedJob = {
  id: string;
  branchId: string;
  status: string;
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
  const identity = await authenticateApiRequest(request);

  const listResponse = await request.get(`${apiURL}/jobs`);
  expect(listResponse.status()).toBe(200);

  const jobs = (await listResponse.json()) as JobListItem[];
  expect(jobs.every((job) => job.branchId === identity.branchId)).toBeTruthy();

  const job = jobs.find((candidate) => candidate.id);

  test.skip(!job, 'Requires at least one job for dispatcher detail API auth coverage');
  if (!job) {
    return;
  }

  const detailResponse = await request.get(`${apiURL}/jobs/${job.id}`);
  expect(detailResponse.status()).toBe(200);
});

test('jobs form options are scoped to the dispatcher session branch', async ({ request }) => {
  const apiURL = getApiURL();
  const identity = await authenticateApiRequest(request);
  const fixture = await createIsolatedCustomerFixture(request);

  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.status()).toBe(200);

  const options = (await optionsResponse.json()) as JobFormOptions;
  expect(options.customers.every((customer) => customer.branchId === identity.branchId)).toBeTruthy();
  expect(options.customers.some((customer) => customer.id === fixture.customerId)).toBeTruthy();

  const customerIds = new Set(options.customers.map((customer) => customer.id));
  expect(options.serviceLocations.every((location) => customerIds.has(location.customerId))).toBeTruthy();
  expect(options.serviceLocations.some((location) => location.id === fixture.serviceLocationId)).toBeTruthy();
  expect(options.airconUnits.every((unit) => customerIds.has(unit.customerId))).toBeTruthy();
  expect(options.airconUnits.some((unit) => unit.id === fixture.airconUnitId)).toBeTruthy();
  expect(options.technicians.every((technician) => technician.id && technician.fullName)).toBeTruthy();
});

test('jobs API creates jobs under the dispatcher session branch', async ({ request }) => {
  const apiURL = getApiURL();
  const identity = await authenticateApiRequest(request);
  const fixture = await createIsolatedCustomerFixture(request);

  const createResponse = await request.post(`${apiURL}/jobs`, {
    data: {
      branchId: 'foreign-branch-from-client',
      customerId: fixture.customerId,
      serviceLocationId: fixture.serviceLocationId,
      airconUnitId: fixture.airconUnitId,
      serviceType: `E2E branch scoped job ${Date.now()}`,
      scheduledStart: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
  });
  expect(createResponse.status()).toBe(201);

  const job = (await createResponse.json()) as CreatedJob;
  expect(job.id).toBeTruthy();
  expect(job.branchId).toBe(identity.branchId);
});

test('jobs API status updates are scoped to dispatcher branch jobs', async ({ request }) => {
  const apiURL = getApiURL();
  await authenticateApiRequest(request);
  const fixture = await createIsolatedCustomerFixture(request);

  const createResponse = await request.post(`${apiURL}/jobs`, {
    data: {
      branchId: 'foreign-branch-from-client',
      customerId: fixture.customerId,
      serviceLocationId: fixture.serviceLocationId,
      airconUnitId: fixture.airconUnitId,
      serviceType: `E2E branch scoped status job ${Date.now()}`,
      scheduledStart: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
  });
  expect(createResponse.status()).toBe(201);

  const job = (await createResponse.json()) as CreatedJob;
  expect(job.id).toBeTruthy();

  const updateResponse = await request.patch(`${apiURL}/jobs/${job.id}/status`, {
    data: { status: 'IN_PROGRESS' },
  });
  expect(updateResponse.status()).toBe(200);

  const updatedJob = (await updateResponse.json()) as CreatedJob;
  expect(updatedJob.id).toBe(job.id);
  expect(updatedJob.status).toBe('IN_PROGRESS');
});
