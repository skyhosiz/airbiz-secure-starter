// RTE: Public-page privacy assertions for the customer payment happy-path E2E.
// Boundary: assertions only; does not alter public payment behavior.
import { expect } from '@playwright/test';

export async function expectNoUnsafePublicText(pageText: string, branchId: string) {
  const forbiddenMarkers = [
    'branchId',
    'publicPaymentTokenHash',
    'tokenHash',
    'slipObjectKey',
    'raw path',
    'storage path',
    'internal notes',
    'internal problem summary',
    'private technician notes',
    'cookie',
    'session',
    'staff controls',
  ];

  for (const marker of forbiddenMarkers) {
    expect(pageText.includes(marker), `public page must not render ${marker}`).toBeFalsy();
  }

  expect(pageText.includes(branchId), 'public page must not render branch id value').toBeFalsy();
}
