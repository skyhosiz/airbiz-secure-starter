import { expect } from '@playwright/test';

export function expectNoUnsafePublicFields(value: unknown) {
  const serialized = JSON.stringify(value);

  for (const forbidden of [
    'branchId',
    'technicianId',
    'technicianNotes',
    'internalCost',
    'internal staff',
    'private technician',
    'problemSummary',
    'slipObjectKey',
    'verifiedById',
    'payments',
    'publicPaymentTokenHash',
    'verify',
    'reject',
  ]) {
    expect(serialized.includes(forbidden), `public response must not expose ${forbidden}`).toBeFalsy();
  }
}
