// RTE: Assertions for notification events read API metadata responses.
// Boundary: response checks only; no fixture setup or app behavior.
import { expect } from '@playwright/test';
import type { EventApiResponse, EventApiRow, EventFixture } from './types';

const FORBIDDEN_RESPONSE_MARKERS = [
  'payloadJson',
  'private-payload-sentinel',
  'dedupeKey',
  'cookie',
  'DATABASE_URL',
  'objectKey',
  'payment-slips',
  'publicPaymentTokenHash',
  'rawPath',
  'session',
  'slipObjectKey',
  'storageKey',
  'storagePath',
  'tokenHash',
  'publicUrl',
  'publicPath',
  '/pay/',
];

export function expectNoSensitiveEventText(serializedBody: string) {
  for (const marker of FORBIDDEN_RESPONSE_MARKERS) {
    expect(serializedBody.includes(marker), `notification events API must not expose ${marker}`).toBeFalsy();
  }
}

export function expectMetadataOnlyRow(row: EventApiRow) {
  expect(row.id).toEqual(expect.any(String));
  expect(row.type).toEqual(expect.any(String));
  expect(row.entityType).toEqual(expect.any(String));
  expect(row.entityId).toEqual(expect.any(String));
  expect(row.status).toEqual(expect.any(String));
  expect(row.createdAt).toEqual(expect.any(String));
  expect(row.updatedAt).toEqual(expect.any(String));
  expect(Object.prototype.hasOwnProperty.call(row, 'processedAt')).toBeTruthy();
  expect(Object.prototype.hasOwnProperty.call(row, 'errorMessage')).toBeTruthy();
  expect(Object.prototype.hasOwnProperty.call(row, 'createdByUserId')).toBeTruthy();
}

export function expectBranchScopedEvents(body: EventApiResponse, branchAEvents: EventFixture[], branchBEvent: EventFixture) {
  const eventIds = body.events.map((event) => event.id);
  for (const event of branchAEvents) {
    expect(eventIds).toContain(event.id);
  }
  expect(eventIds).not.toContain(branchBEvent.id);
  for (const row of body.events) {
    expectMetadataOnlyRow(row);
  }
}
