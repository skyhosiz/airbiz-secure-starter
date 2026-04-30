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

type BranchBFixture = {
  branchId: string;
  jobId: string;
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string;
  technicianId: string;
  expectedBranchAId: string | null;
};

type BranchARelations = {
  customerId: string;
  serviceLocationId: string;
  airconUnitId?: string;
  technicianId?: string;
};

const BRANCH_B_FIXTURE_ENV = {
  branchId: 'PLAYWRIGHT_BRANCH_B_ID',
  jobId: 'PLAYWRIGHT_BRANCH_B_JOB_ID',
  customerId: 'PLAYWRIGHT_BRANCH_B_CUSTOMER_ID',
  serviceLocationId: 'PLAYWRIGHT_BRANCH_B_LOCATION_ID',
  airconUnitId: 'PLAYWRIGHT_BRANCH_B_UNIT_ID',
  technicianId: 'PLAYWRIGHT_BRANCH_B_TECHNICIAN_ID',
} as const;

function readRequiredEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function readBranchBFixture(): BranchBFixture {
  const missingEnvNames = Object.values(BRANCH_B_FIXTURE_ENV).filter((name) => !readRequiredEnv(name));

  if (missingEnvNames.length > 0) {
    throw new Error(`Branch B jobs regression requires env vars: ${missingEnvNames.join(', ')}`);
  }

  return {
    branchId: readRequiredEnv(BRANCH_B_FIXTURE_ENV.branchId),
    jobId: readRequiredEnv(BRANCH_B_FIXTURE_ENV.jobId),
    customerId: readRequiredEnv(BRANCH_B_FIXTURE_ENV.customerId),
    serviceLocationId: readRequiredEnv(BRANCH_B_FIXTURE_ENV.serviceLocationId),
    airconUnitId: readRequiredEnv(BRANCH_B_FIXTURE_ENV.airconUnitId),
    technicianId: readRequiredEnv(BRANCH_B_FIXTURE_ENV.technicianId),
    expectedBranchAId: process.env.PLAYWRIGHT_BRANCH_A_ID?.trim() || null,
  };
}

function selectBranchARelations(options: JobFormOptions, branchBFixture: BranchBFixture): BranchARelations {
  const customers = options.customers.filter((customer) => customer.id !== branchBFixture.customerId);
  const customerIds = new Set(customers.map((customer) => customer.id));
  const serviceLocations = options.serviceLocations.filter(
    (location) => location.id !== branchBFixture.serviceLocationId && customerIds.has(location.customerId),
  );
  const customer = customers.find((candidate) =>
    serviceLocations.some((location) => location.customerId === candidate.id),
  );

  if (!customer) {
    throw new Error('Branch B jobs regression requires a same-branch customer with a service location');
  }

  const serviceLocation = serviceLocations.find((candidate) => candidate.customerId === customer.id);

  if (!serviceLocation) {
    throw new Error('Branch B jobs regression requires a same-branch service location for the selected customer');
  }

  const airconUnit = options.airconUnits.find(
    (candidate) =>
      candidate.id !== branchBFixture.airconUnitId &&
      candidate.customerId === customer.id &&
      candidate.serviceLocationId === serviceLocation.id,
  );
  const technician = options.technicians.find((candidate) => candidate.id !== branchBFixture.technicianId);

  const relations: BranchARelations = {
    customerId: customer.id,
    serviceLocationId: serviceLocation.id,
  };

  if (airconUnit) {
    relations.airconUnitId = airconUnit.id;
  }

  if (technician) {
    relations.technicianId = technician.id;
  }

  return relations;
}

function expectBranchARelationsDoNotUseBranchB(relations: BranchARelations, branchBFixture: BranchBFixture) {
  expect(relations.customerId === branchBFixture.customerId, 'selected Branch A customer must not be Branch B').toBeFalsy();
  expect(
    relations.serviceLocationId === branchBFixture.serviceLocationId,
    'selected Branch A service location must not be Branch B',
  ).toBeFalsy();

  if (relations.airconUnitId) {
    expect(relations.airconUnitId === branchBFixture.airconUnitId, 'selected Branch A aircon unit must not be Branch B').toBeFalsy();
  }

  if (relations.technicianId) {
    expect(relations.technicianId === branchBFixture.technicianId, 'selected Branch A technician must not be Branch B').toBeFalsy();
  }
}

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

test('jobs API enforces Branch A dispatcher scope against explicit Branch B fixture records', async ({ request }) => {
  const apiURL = getApiURL();
  const branchBFixture = readBranchBFixture();
  const identity = await authenticateApiRequest(request);
  const expectedBranchAId = branchBFixture.expectedBranchAId ?? identity.branchId;

  expect(identity.branchId === expectedBranchAId, 'authenticated dispatcher must belong to the expected Branch A').toBeTruthy();
  expect(identity.branchId === branchBFixture.branchId, 'authenticated dispatcher must not belong to Branch B').toBeFalsy();

  const listResponse = await request.get(`${apiURL}/jobs`);
  expect(listResponse.status()).toBe(200);
  const jobs = (await listResponse.json()) as JobListItem[];
  expect(Array.isArray(jobs), 'GET /jobs should return an array').toBeTruthy();
  expect(jobs.some((job) => job.id === branchBFixture.jobId), 'GET /jobs must not include the Branch B job').toBeFalsy();

  const detailResponse = await request.get(`${apiURL}/jobs/${branchBFixture.jobId}`);
  expect(detailResponse.status()).toBe(404);

  const outOfScopeStatusResponse = await request.patch(`${apiURL}/jobs/${branchBFixture.jobId}/status`, {
    data: { status: 'IN_PROGRESS' },
  });
  expect(outOfScopeStatusResponse.status()).toBe(404);

  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.status()).toBe(200);
  const options = (await optionsResponse.json()) as JobFormOptions;
  expect(options.customers.some((customer) => customer.id === branchBFixture.customerId), 'form options must exclude Branch B customer').toBeFalsy();
  expect(
    options.serviceLocations.some((location) => location.id === branchBFixture.serviceLocationId),
    'form options must exclude Branch B service location',
  ).toBeFalsy();
  expect(options.airconUnits.some((unit) => unit.id === branchBFixture.airconUnitId), 'form options must exclude Branch B aircon unit').toBeFalsy();
  expect(
    options.technicians.some((technician) => technician.id === branchBFixture.technicianId),
    'form options must exclude Branch B technician',
  ).toBeFalsy();

  const branchARelations = selectBranchARelations(options, branchBFixture);
  expectBranchARelationsDoNotUseBranchB(branchARelations, branchBFixture);

  const legacyBranchIdCreateResponse = await request.post(`${apiURL}/jobs`, {
    data: {
      branchId: branchBFixture.branchId,
      customerId: branchARelations.customerId,
      serviceLocationId: branchARelations.serviceLocationId,
      airconUnitId: branchARelations.airconUnitId,
      technicianId: branchARelations.technicianId,
      serviceType: `E2E cross-branch legacy branchId ${Date.now()}`,
      scheduledStart: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
  });
  expect(legacyBranchIdCreateResponse.status()).toBe(201);

  const createdJob = (await legacyBranchIdCreateResponse.json()) as CreatedJob;
  expect(createdJob.id, 'created same-branch job should include id').toBeTruthy();
  expect(createdJob.branchId === expectedBranchAId, 'created job must use authenticated Branch A').toBeTruthy();
  expect(createdJob.branchId === branchBFixture.branchId, 'created job must not use legacy Branch B client branchId').toBeFalsy();

  const branchBRelationCreateResponse = await request.post(`${apiURL}/jobs`, {
    data: {
      branchId: branchBFixture.branchId,
      customerId: branchBFixture.customerId,
      serviceLocationId: branchBFixture.serviceLocationId,
      airconUnitId: branchBFixture.airconUnitId,
      technicianId: branchBFixture.technicianId,
      serviceType: `E2E rejected Branch B relation job ${Date.now()}`,
      scheduledStart: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
  });
  expect(branchBRelationCreateResponse.status()).toBe(400);
});
