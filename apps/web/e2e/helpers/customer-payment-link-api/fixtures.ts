import { expect, test } from '@playwright/test';
import { getCredentials } from './credentials';
import { setupState } from './state';
import type { SetupState, UserRole } from './types';

export function getFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'customer payment link fixture setup blocked');
  expect(setupState.branchA, 'Branch A fixture should be created').not.toBeNull();
  expect(setupState.branchB, 'Branch B fixture should be created').not.toBeNull();

  return {
    branchA: setupState.branchA!,
    branchB: setupState.branchB!,
    credentials: setupState.credentials,
  };
}

export function getRoleCredentials(credentials: SetupState['credentials'], role: UserRole | 'BRANCH_B_ACCOUNTANT') {
  return getCredentials(credentials, role);
}
