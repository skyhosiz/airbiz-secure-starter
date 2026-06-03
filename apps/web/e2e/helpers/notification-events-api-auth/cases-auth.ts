// RTE: Auth/RBAC cases for notification events read API E2E.
// Boundary: invokes protected API only; no product behavior changes.
import { expect, type APIRequestContext } from '@playwright/test';
import { createAuthSession, getApiURL } from '../auth';
import { getNotificationEventsApiAuthFixturesOrSkip } from './state';

export async function rejectUnauthenticatedAndNonOwnerAdminNotificationEvents(request: APIRequestContext) {
  const fixtures = getNotificationEventsApiAuthFixturesOrSkip();
  const apiURL = getApiURL();
  const unauthenticatedResponse = await request.get(`${apiURL}/notifications/events`);
  expect(unauthenticatedResponse.status()).toBe(401);

  await createAuthSession(request, fixtures.technicianCredentials);
  const technicianResponse = await request.get(`${apiURL}/notifications/events`);
  expect(technicianResponse.status()).toBe(403);

  await createAuthSession(request, fixtures.accountantCredentials);
  const accountantResponse = await request.get(`${apiURL}/notifications/events`);
  expect(accountantResponse.status()).toBe(403);
}
