// RTE: Shared state for MFA setup UI E2E fixtures.
// Boundary: test fixture state only; no product session state.
import { expect, test } from '@playwright/test';
import type { SetupState } from './types';

export const mfaSetupUiState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  branchId: null,
  owner: null,
  admin: null,
  dispatcher: null,
  technician: null,
  createdUserIds: [],
  createdBranchIds: [],
};

export function setMfaSetupUiBlocker(reason: string) {
  mfaSetupUiState.blocker = reason;
  console.warn(`[mfa-setup-ui] skipped: ${reason}`);
}

export function getMfaSetupUiFixtureOrSkip<T>(value: T | null, label: string) {
  test.skip(Boolean(mfaSetupUiState.blocker), mfaSetupUiState.blocker ?? 'MFA setup UI fixture setup blocked');
  expect(value, `${label} fixture should exist`).not.toBeNull();
  return value as T;
}
