import { expect, test } from '@playwright/test';
import { authenticateApiRequest, getApiURL, getTechnicianAuthCredentials } from '../helpers/auth';

function createCustomerPayload() {
  const suffix = Date.now().toString();

  return {
    branchId: 'dev-test-branch',
    fullName: `E2E API Guard Customer ${suffix}`,
    phone: `+668${suffix.slice(-8)}`,
    notes: `E2E API guard ${suffix}`,
  };
}

test('customer API rejects unauthenticated reads and mutations', async ({ request }) => {
  const apiURL = getApiURL();

  const readResponse = await request.get(`${apiURL}/customers`);
  expect(readResponse.status()).toBe(401);

  const createResponse = await request.post(`${apiURL}/customers`, {
    data: createCustomerPayload(),
  });
  expect(createResponse.status()).toBe(401);
});

test('customer API rejects technician reads and mutations', async ({ request }) => {
  const apiURL = getApiURL();
  await authenticateApiRequest(request, getTechnicianAuthCredentials());

  const readResponse = await request.get(`${apiURL}/customers`);
  expect(readResponse.status()).toBe(403);

  const createResponse = await request.post(`${apiURL}/customers`, {
    data: createCustomerPayload(),
  });
  expect(createResponse.status()).toBe(403);
});

test('customer API allows dispatcher reads', async ({ request }) => {
  const apiURL = getApiURL();
  const identity = await authenticateApiRequest(request);

  const readResponse = await request.get(`${apiURL}/customers`);
  expect(readResponse.status()).toBe(200);

  const customers = (await readResponse.json()) as Array<{ id: string; branchId: string }>;
  expect(customers.every((customer) => customer.branchId === identity.branchId)).toBeTruthy();

  const customer = customers.find((candidate) => candidate.id);
  test.skip(!customer, 'Requires at least one same-branch customer for customer detail branch scoping');
  if (!customer) {
    return;
  }

  const detailResponse = await request.get(`${apiURL}/customers/${customer.id}`);
  expect(detailResponse.status()).toBe(200);
  const detail = (await detailResponse.json()) as { id: string; branchId: string };
  expect(detail.id).toBe(customer.id);
  expect(detail.branchId).toBe(identity.branchId);
});

test('customer API creates customers under the session branch', async ({ request }) => {
  const apiURL = getApiURL();
  const identity = await authenticateApiRequest(request);

  const createResponse = await request.post(`${apiURL}/customers`, {
    data: {
      ...createCustomerPayload(),
      branchId: 'foreign-branch-from-client',
    },
  });
  expect(createResponse.status()).toBe(201);

  const customer = (await createResponse.json()) as { id: string; branchId: string };
  expect(customer.branchId).toBe(identity.branchId);
});
