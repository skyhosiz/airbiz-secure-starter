// RTE: Public page privacy assertions for customer payment page E2E.
// Boundary: assertion helper only.
import { expect } from '@playwright/test';

export async function expectNoUnsafeRenderedText(pageText: string, branchId: string | null) {
  const forbiddenMarkers = [
    'branchId',
    'slipObjectKey',
    'payment-slips',
    'storage path',
    'raw path',
    'staff controls',
    'internal notes',
    'internal problem summary',
    'private technician notes',
    'technicianNotes',
  ];

  for (const marker of forbiddenMarkers) {
    expect(pageText.includes(marker), `public page must not render ${marker}`).toBeFalsy();
  }

  if (branchId) {
    expect(pageText.includes(branchId), 'public page must not render branch id value').toBeFalsy();
  }
}
