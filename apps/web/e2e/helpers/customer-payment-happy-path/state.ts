// RTE: Shared mutable fixture state for the customer payment happy-path E2E.
// Boundary: test state only; does not alter app session or payment behavior.
import { expect, test } from '@playwright/test';
import type { LoginCredentials } from '../self-contained-fixtures';
import type {
  CustomerPaymentHappyPathInvoiceFixture,
  CustomerPaymentHappyPathSetupState,
} from './types';

export const customerPaymentHappyPathState: CustomerPaymentHappyPathSetupState = {
  blocker: null,
  cleanup: 'not-run',
  ownerCredentials: null,
  invoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
  createdPaymentIds: [],
};

export function setCustomerPaymentHappyPathBlocker(reason: string) {
  customerPaymentHappyPathState.blocker = reason;
  console.warn(`[customer-payment-happy-path] skipped: ${reason}`);
}

export function getCustomerPaymentHappyPathFixturesOrSkip() {
  test.skip(
    Boolean(customerPaymentHappyPathState.blocker),
    customerPaymentHappyPathState.blocker ?? 'customer payment happy path fixture setup blocked',
  );
  expect(customerPaymentHappyPathState.ownerCredentials, 'owner credentials should be created').toBeTruthy();
  expect(customerPaymentHappyPathState.invoice, 'invoice fixture should be created').toBeTruthy();

  return {
    ownerCredentials: customerPaymentHappyPathState.ownerCredentials as LoginCredentials,
    invoice: customerPaymentHappyPathState.invoice as CustomerPaymentHappyPathInvoiceFixture,
  };
}
