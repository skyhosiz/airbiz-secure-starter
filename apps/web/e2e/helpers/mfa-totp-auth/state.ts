// RTE: Shared MFA TOTP auth E2E fixture state.
// Boundary: test state only; no direct DB or network access.
import { expect, test } from '@playwright/test';
import type { OwnerFixture, RoleFixture, SetupState } from './types';

export const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  branchId: null,
  owner: null,
  dispatcher: null,
  technician: null,
  createdUserIds: [],
  createdBranchIds: [],
};

export function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[mfa-totp-auth] skipped: ${reason}`);
}

export function getOwnerFixtureOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'MFA fixture setup blocked');
  expect(setupState.owner, 'owner fixture should exist').not.toBeNull();
  return setupState.owner as OwnerFixture;
}

export function getEnabledOwnerFixtureOrSkip() {
  const owner = getOwnerFixtureOrSkip();
  expect(owner.totpSecret, 'owner TOTP secret should be available in memory after setup test').toBeTruthy();
  return owner as OwnerFixture & { totpSecret: string };
}

export function getRoleFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'MFA fixture setup blocked');
  expect(setupState.dispatcher, 'dispatcher fixture should exist').not.toBeNull();
  expect(setupState.technician, 'technician fixture should exist').not.toBeNull();

  return {
    dispatcher: setupState.dispatcher as RoleFixture,
    technician: setupState.technician as RoleFixture,
  };
}
