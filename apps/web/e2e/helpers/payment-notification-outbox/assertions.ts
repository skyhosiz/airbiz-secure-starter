// RTE: Payment notification outbox event safety assertions.
// Boundary: test assertions only.
import { expect } from '@playwright/test';
import type { NotificationEventRecord } from './types';

export function expectSanitizedEvent(event: NotificationEventRecord) {
  expect(event.status).toBe('PENDING');

  const serializedPayload = JSON.stringify(event.payloadJson);
  const forbiddenMarkers = [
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
    'token',
    'tokenHash',
    'publicUrl',
    'publicPath',
    '/pay/',
  ];

  for (const marker of forbiddenMarkers) {
    expect(serializedPayload.includes(marker), `notification event payload must not contain ${marker}`).toBeFalsy();
  }
}
