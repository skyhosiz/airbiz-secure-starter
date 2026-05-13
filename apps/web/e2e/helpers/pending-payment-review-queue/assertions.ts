// RTE: UI privacy assertions for pending payment review queue E2E.
// Boundary: assertions and locators only; does not alter queue behavior.
import { expect, type Page } from '@playwright/test';

export function expectNoUnsafeQueueText(pageText: string, branchId: string) {
  const forbiddenMarkers = [
    'slipObjectKey',
    'payment-slips',
    'raw path',
    'storage path',
    'tokenHash',
    'publicPaymentTokenHash',
    'intent id',
    'paymentIntentId',
    'branchId',
    'internal problem summary',
    'private technician notes',
  ];

  for (const marker of forbiddenMarkers) {
    expect(pageText.includes(marker), `pending payment review queue must not render ${marker}`).toBeFalsy();
  }

  expect(pageText.includes(branchId), 'pending payment review queue must not render branch id value').toBeFalsy();
}

export function getPendingReviewRow(page: Page, invoiceNumber: string) {
  return page.getByTestId('pending-payment-review-row').filter({ hasText: invoiceNumber });
}
