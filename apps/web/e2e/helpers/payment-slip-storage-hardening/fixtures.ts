// RTE: Fixture access guard for payment slip storage hardening E2E.
// Boundary: test skip/assertion helper only.
import { expect, test } from '@playwright/test';
import type { LoginCredentials } from '../self-contained-fixtures';
import { setupState } from './state';
import type { InvoiceFixture } from './types';

export function getFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'payment slip storage hardening fixture setup blocked');
  expect(setupState.ownerCredentials, 'owner credentials should be created').toBeTruthy();
  expect(setupState.staffInvoice, 'staff invoice fixture should be created').toBeTruthy();
  expect(setupState.publicInvoice, 'public invoice fixture should be created').toBeTruthy();
  expect(setupState.rejectedInvoice, 'rejected invoice fixture should be created').toBeTruthy();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    staffInvoice: setupState.staffInvoice as InvoiceFixture,
    publicInvoice: setupState.publicInvoice as InvoiceFixture,
    rejectedInvoice: setupState.rejectedInvoice as InvoiceFixture,
  };
}
