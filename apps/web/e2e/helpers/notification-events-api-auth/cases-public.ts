// RTE: Public endpoint absence cases for notification events read API E2E.
// Boundary: API route exposure checks only.
import { expect, request as playwrightRequest } from '@playwright/test';
import { getApiURL } from '../auth';

export async function noPublicNotificationEventEndpointExists() {
  const publicContext = await playwrightRequest.newContext();

  try {
    const apiURL = getApiURL();
    const protectedResponse = await publicContext.get(`${apiURL}/notifications/events`);
    expect(protectedResponse.status()).toBe(401);

    for (const route of ['/notification-events', '/public/notification-events']) {
      const response = await publicContext.get(`${apiURL}${route}`);
      expect([401, 404]).toContain(response.status());
    }
  } finally {
    await publicContext.dispose();
  }
}
