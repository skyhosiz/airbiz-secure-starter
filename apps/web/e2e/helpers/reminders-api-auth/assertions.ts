// RTE: Response assertions for reminders API auth E2E.
// Boundary: dry-run response checks only; no fixture setup or app behavior.
import { expect } from '@playwright/test';
import type { JobReminderCandidate, ReminderCandidate, ReminderRecipientStatus } from './types';

export function expectDryRunEnvelope(body: { type: 'invoice' | 'job'; mode: 'dry_run'; sent: false }, type: 'invoice' | 'job') {
  expect(body.type).toBe(type);
  expect(body.mode).toBe('dry_run');
  expect(body.sent).toBe(false);
}

export function expectNoSensitiveReminderText(serializedBody: string, fullLineUserId: string, fullPhone: string) {
  for (const unsafeText of [fullLineUserId, fullPhone, 'LINE_CHANNEL_ACCESS_TOKEN', 'LINE_CHANNEL_SECRET', 'token']) {
    expect(serializedBody).not.toContain(unsafeText);
  }
}

export function expectReminderRecipient(candidate: ReminderCandidate | JobReminderCandidate | undefined, status: ReminderRecipientStatus) {
  expect(candidate).toBeTruthy();
  expect(candidate?.recipientStatus).toBe(status);
  if (status === 'ready') {
    expect(candidate?.recipient.lineUserIdMasked).toMatch(/^U[a-f0-9]{3}\.\.\.[a-f0-9]{4}$/);
    return;
  }
  expect(candidate?.recipient.lineUserIdMasked).toBeNull();
}
