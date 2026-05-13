// RTE: Fixture access guard for staff payment-link controls E2E.
// Boundary: test skip/assertion helper only.
import { expect, test } from '@playwright/test';
import type { LoginCredentials } from '../self-contained-fixtures';
import { setupState } from './state';
import type { InvoiceFixture } from './types';

export function getFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'staff payment link controls fixture setup blocked');
  expect(setupState.ownerCredentials, 'owner credentials should be created').toBeTruthy();
  expect(setupState.technicianCredentials, 'technician credentials should be created').toBeTruthy();
  expect(setupState.invoice, 'invoice fixture should be created').toBeTruthy();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    technicianCredentials: setupState.technicianCredentials as LoginCredentials,
    invoice: setupState.invoice as InvoiceFixture,
  };
}
