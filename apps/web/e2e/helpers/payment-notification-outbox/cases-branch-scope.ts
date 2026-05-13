// RTE: Notification event branch scope and public endpoint absence proof.
// Boundary: API test case only; no product behavior.
import { expect, request as playwrightRequest } from '@playwright/test';
import { getApiURL } from '../auth';
import { expectSanitizedEvent } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { findEvents } from './queries';

export async function requireBranchScopedEventsAndNoPublicEndpoint() {
  const { publicUploadInvoice, branchBInvoice } = getFixturesOrSkip();

  const branchAEvents = await findEvents({ branchId: publicUploadInvoice.branchId, status: 'PENDING' });
  expect(branchAEvents.length).toBeGreaterThan(0);
  for (const event of branchAEvents) {
    expect(event.branchId).toBe(publicUploadInvoice.branchId);
    expectSanitizedEvent(event);
  }

  const branchBEvents = await findEvents({ branchId: branchBInvoice.branchId, status: 'PENDING' });
  expect(branchBEvents).toHaveLength(0);

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicRoutes = ['/notification-events', '/notifications/events', '/public/notification-events'];
    for (const route of publicRoutes) {
      const response = await publicContext.get(`${getApiURL()}${route}`);
      expect([401, 404]).toContain(response.status());
    }
  } finally {
    await publicContext.dispose();
  }
}
