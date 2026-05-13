import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { getFixturesOrSkip, getRoleCredentials } from './fixtures';
import type { PublicPaymentLinkResponse } from './types';

export async function rejectUnauthenticatedAndDisallowedPaymentLinkGeneration(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  const unauthenticatedResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(unauthenticatedResponse.status()).toBe(401);

  await authenticateApiRequest(request, getRoleCredentials(credentials, 'TECHNICIAN'));
  const technicianResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(technicianResponse.status()).toBe(403);

  await authenticateApiRequest(request, getRoleCredentials(credentials, 'DISPATCHER'));
  const dispatcherResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(dispatcherResponse.status()).toBe(403);
}

export async function requireBranchScopedPaymentLinks(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  for (const role of ['OWNER', 'ADMIN', 'ACCOUNTANT'] as const) {
    await authenticateApiRequest(request, getRoleCredentials(credentials, role));
    const response = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
    expect(response.status()).toBe(201);
    const body = (await response.json()) as PublicPaymentLinkResponse;
    expect(body.token).toBeTruthy();
    expect(body.publicPath).toBe(`/pay/${body.token}`);
    expect(body.expiresAt).toBeTruthy();
  }
}

export async function requireBranchScopedStaffAccess(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getRoleCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));

  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(404);

  const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(metadataResponse.status()).toBe(404);

  const revokeResponse = await request.patch(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(404);
}
