import { expect, test } from '@playwright/test';
import { authenticateApiRequest, getApiURL, getTechnicianAuthCredentials } from './helpers/auth';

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
  await authenticateApiRequest(request);

  const readResponse = await request.get(`${apiURL}/customers`);
  expect(readResponse.status()).toBe(200);
});
