// RTE: Fixture accessors for customer payment page E2E cases.
// Boundary: assertion/test helper only.
import { expect, test } from '@playwright/test';
import type { LoginCredentials } from '../self-contained-fixtures';
import { setupState } from './state';
import type { InvoiceFixture } from './types';

export function getFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'customer payment page fixture setup blocked');
  expect(setupState.ownerCredentials, 'owner credentials should be created').toBeTruthy();
  expect(setupState.primaryInvoice, 'primary invoice should be created').toBeTruthy();
  expect(setupState.validationInvoice, 'validation invoice should be created').toBeTruthy();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    primaryInvoice: setupState.primaryInvoice as InvoiceFixture,
    validationInvoice: setupState.validationInvoice as InvoiceFixture,
    expiredToken: setupState.expiredToken as string,
    revokedToken: setupState.revokedToken as string,
  };
}
