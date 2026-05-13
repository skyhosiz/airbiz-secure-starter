// RTE: Fixture accessors for PaymentIntent foundation E2E cases.
// Boundary: assertion/test helper only.
import { expect, test } from '@playwright/test';
import type { LoginCredentials } from '../self-contained-fixtures';
import { setupState } from './state';
import type { SetupState, UserRole } from './types';

export function getFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'payment intent fixture setup blocked');
  expect(setupState.branchA, 'Branch A fixture should be created').toBeTruthy();
  expect(setupState.branchB, 'Branch B fixture should be created').toBeTruthy();

  return {
    branchA: setupState.branchA!,
    branchB: setupState.branchB!,
    credentials: setupState.credentials,
  };
}

export function getCredentials(credentials: SetupState['credentials'], role: UserRole | 'BRANCH_B_ACCOUNTANT') {
  const selected = credentials[role];
  expect(selected, `${role} credentials should be created`).toBeTruthy();
  return selected as LoginCredentials;
}
