// RTE: Invoices API auth/RBAC cases.
// Boundary: API-level unauthenticated and technician denial only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { getFixturesOrSkip, skipIfSetupBlocked } from './state';

export async function rejectUnauthenticatedInvoiceAccess(request: APIRequestContext) {
  skipIfSetupBlocked();
  const apiURL = getApiURL();

  const listResponse = await request.get(`${apiURL}/invoices`);
  expect(listResponse.status()).toBe(401);

  const listSummaryResponse = await request.get(`${apiURL}/invoices/list-summary`);
  expect(listSummaryResponse.status()).toBe(401);

  const createResponse = await request.post(`${apiURL}/invoices`, {
    data: {
      jobId: 'not-a-real-job-id',
      subtotal: 1000,
    },
  });
  expect(createResponse.status()).toBe(401);

  const verifyResponse = await request.patch(`${apiURL}/invoices/not-real/payments/not-real/verify`);
  expect(verifyResponse.status()).toBe(401);
}

export async function rejectTechnicianInvoiceAccess(request: APIRequestContext) {
  const apiURL = getApiURL();
  const { technicianCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, technicianCredentials);

  const listResponse = await request.get(`${apiURL}/invoices`);
  expect(listResponse.status()).toBe(403);

  const listSummaryResponse = await request.get(`${apiURL}/invoices/list-summary`);
  expect(listSummaryResponse.status()).toBe(403);
}
