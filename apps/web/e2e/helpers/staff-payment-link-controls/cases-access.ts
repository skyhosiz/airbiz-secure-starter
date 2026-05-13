// RTE: Staff payment-link API access-control E2E case.
// Boundary: test case helper only; no product behavior.
import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { getFixturesOrSkip } from './fixtures';

export async function requirePublicAndDisallowedUsersCannotCallStaffApis(request: APIRequestContext) {
  const { technicianCredentials, invoice } = getFixturesOrSkip();
  const apiURL = getApiURL();

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicGenerateResponse = await publicContext.post(`${apiURL}/invoices/${invoice.invoiceId}/public-payment-link`);
    expect(publicGenerateResponse.status()).toBe(401);

    const publicRevokeResponse = await publicContext.patch(`${apiURL}/invoices/${invoice.invoiceId}/public-payment-link/revoke`);
    expect(publicRevokeResponse.status()).toBe(401);
  } finally {
    await publicContext.dispose();
  }

  await authenticateApiRequest(request, technicianCredentials);
  const technicianGenerateResponse = await request.post(`${apiURL}/invoices/${invoice.invoiceId}/public-payment-link`);
  expect(technicianGenerateResponse.status()).toBe(403);

  const technicianRevokeResponse = await request.patch(`${apiURL}/invoices/${invoice.invoiceId}/public-payment-link/revoke`);
  expect(technicianRevokeResponse.status()).toBe(403);
}
