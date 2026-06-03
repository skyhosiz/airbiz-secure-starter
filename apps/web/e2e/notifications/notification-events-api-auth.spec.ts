// RTE: Verifies protected staff notification event read API boundaries.
// Boundary: API metadata read proof only; no LINE, worker, retry, or status processing.
import { test } from '@playwright/test';
import {
  adminCanListNotificationEvents,
  cleanupNotificationEventsApiAuthFixtures,
  noPublicNotificationEventEndpointExists,
  ownerCanListBranchScopedNotificationEvents,
  rejectUnauthenticatedAndNonOwnerAdminNotificationEvents,
  responseOmitsRawPayloadAndGetDoesNotMutateStatus,
  setupNotificationEventsApiAuthFixtures,
} from '../helpers/notification-events-api-auth';

test.describe.configure({ mode: 'serial' });

test.beforeAll(setupNotificationEventsApiAuthFixtures);
test.afterAll(cleanupNotificationEventsApiAuthFixtures);

test('notification events API rejects unauthenticated and non owner/admin requests', async ({ request }) => {
  await rejectUnauthenticatedAndNonOwnerAdminNotificationEvents(request);
});

test('owner can list branch-scoped notification event metadata', async ({ request }) => {
  await ownerCanListBranchScopedNotificationEvents(request);
});

test('admin can list notification event metadata', async ({ request }) => {
  await adminCanListNotificationEvents(request);
});

test('notification events API omits raw payloads and does not mutate status', async ({ request }) => {
  await responseOmitsRawPayloadAndGetDoesNotMutateStatus(request);
});

test('no public notification event endpoint is exposed', async () => {
  await noPublicNotificationEventEndpointExists();
});
