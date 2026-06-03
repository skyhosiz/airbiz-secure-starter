// RTE: Branch scope and metadata cases for notification events read API E2E.
// Boundary: read-only API assertions; no event status processing.
import { expect, type APIRequestContext } from '@playwright/test';
import { createAuthSession, getApiURL } from '../auth';
import { createPrismaClient } from '../self-contained-fixtures';
import { expectBranchScopedEvents, expectNoSensitiveEventText } from './assertions';
import { getNotificationEventsApiAuthFixturesOrSkip } from './state';
import type { EventApiResponse, PrismaClientLike } from './types';

async function readTrackedEventStatuses() {
  const fixtures = getNotificationEventsApiAuthFixturesOrSkip();
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.notificationEvent.findMany({
      where: { id: { in: [fixtures.branchAEvent.id, fixtures.branchAOldEvent.id, fixtures.branchBEvent.id] } },
      select: { id: true, status: true, type: true },
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function ownerCanListBranchScopedNotificationEvents(request: APIRequestContext) {
  const fixtures = getNotificationEventsApiAuthFixturesOrSkip();
  const apiURL = getApiURL();
  await createAuthSession(request, fixtures.ownerCredentials);
  const response = await request.get(`${apiURL}/notifications/events`);
  expect(response.status()).toBe(200);
  const body = (await response.json()) as EventApiResponse;
  expect(body.limit).toBe(50);
  expectBranchScopedEvents(body, [fixtures.branchAEvent, fixtures.branchAOldEvent], fixtures.branchBEvent);
  expectNoSensitiveEventText(JSON.stringify(body));
}

export async function adminCanListNotificationEvents(request: APIRequestContext) {
  const fixtures = getNotificationEventsApiAuthFixturesOrSkip();
  const apiURL = getApiURL();
  await createAuthSession(request, fixtures.adminCredentials);
  const response = await request.get(`${apiURL}/notifications/events?type=PAYMENT_VERIFIED&status=PENDING&limit=250`);
  expect(response.status()).toBe(200);
  const body = (await response.json()) as EventApiResponse;
  expect(body.limit).toBe(100);
  const eventIds = body.events.map((event) => event.id);
  expect(eventIds).toContain(fixtures.branchAEvent.id);
  expect(eventIds).not.toContain(fixtures.branchAOldEvent.id);
  expect(eventIds).not.toContain(fixtures.branchBEvent.id);
  expectNoSensitiveEventText(JSON.stringify(body));
}

export async function responseOmitsRawPayloadAndGetDoesNotMutateStatus(request: APIRequestContext) {
  const fixtures = getNotificationEventsApiAuthFixturesOrSkip();
  const before = await readTrackedEventStatuses();
  const apiURL = getApiURL();
  await createAuthSession(request, fixtures.ownerCredentials);
  const response = await request.get(`${apiURL}/notifications/events?limit=1`);
  expect(response.status()).toBe(200);
  const body = (await response.json()) as EventApiResponse;
  expect(body.events).toHaveLength(1);
  expectNoSensitiveEventText(JSON.stringify(body));
  const after = await readTrackedEventStatuses();
  expect(after).toEqual(expect.arrayContaining(before));
}
