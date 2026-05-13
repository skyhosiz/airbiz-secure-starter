// RTE: Shared assertions for staff payment-link controls E2E.
// Boundary: rendered text safety assertions only.
import { expect } from '@playwright/test';

export async function expectNoUnsafeStaffText(pageText: string, branchId: string) {
  const forbiddenMarkers = [
    'publicPaymentTokenHash',
    'tokenHash',
    'slipObjectKey',
    'raw path',
    'storage path',
    'internal audit',
    'session',
    'cookie',
  ];

  for (const marker of forbiddenMarkers) {
    expect(pageText.includes(marker), `staff payment-link UI must not render ${marker}`).toBeFalsy();
  }

  expect(pageText.includes(branchId), 'staff payment-link UI must not render branch id value').toBeFalsy();
}
