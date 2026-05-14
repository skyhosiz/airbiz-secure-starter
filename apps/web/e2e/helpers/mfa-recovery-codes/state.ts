// RTE: Shared state for MFA recovery code E2E fixtures.
// Boundary: test fixture state only; no product session state.
import { expect, test } from '@playwright/test';
import type { SetupState } from './types';

export const mfaRecoveryCodeState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  branchId: null,
  owner: null,
  admin: null,
  dispatcher: null,
  technician: null,
  ownerRecoveryCodes: [],
  adminRecoveryCodes: [],
  createdUserIds: [],
  createdBranchIds: [],
};

export function setMfaRecoveryCodeBlocker(reason: string) {
  mfaRecoveryCodeState.blocker = reason;
  console.warn(`[mfa-recovery-codes] skipped: ${reason}`);
}

export function getMfaRecoveryCodeFixtureOrSkip<T>(value: T | null, label: string) {
  test.skip(Boolean(mfaRecoveryCodeState.blocker), mfaRecoveryCodeState.blocker ?? 'MFA recovery fixture setup blocked');
  expect(value, `${label} fixture should exist`).not.toBeNull();
  return value as T;
}
