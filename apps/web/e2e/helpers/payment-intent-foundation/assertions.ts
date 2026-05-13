// RTE: PaymentIntent foundation response safety assertions.
// Boundary: test assertions only.
import { expect } from '@playwright/test';

export function expectNoUnsafePaymentIntentFields(value: unknown) {
  const serialized = JSON.stringify(value);

  for (const forbidden of ['branchId', 'paymentIntentId', 'publicPaymentTokenHash', 'createdByUserId', 'cancelledByUserId']) {
    expect(serialized.includes(forbidden), `response must not expose ${forbidden}`).toBeFalsy();
  }
}
