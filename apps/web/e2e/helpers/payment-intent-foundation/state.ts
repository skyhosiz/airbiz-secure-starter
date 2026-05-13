// RTE: Mutable fixture state for the serial PaymentIntent foundation E2E spec.
// Boundary: tracks test fixture ids only; no product behavior.
import type { SetupState } from './types';

export const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  branchA: null,
  branchB: null,
  credentials: {},
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

export function recordBlocker(reason: string) {
  setupState.blocker = setupState.blocker ?? reason;
  console.warn(`[payment-intent-foundation] skipped: ${reason}`);
}
