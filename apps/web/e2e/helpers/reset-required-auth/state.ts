// RTE: Shared reset-required auth E2E fixture state.
// Boundary: test state only; no direct DB or network access.
import { expect, test } from '@playwright/test';
import type { LoginCredentials } from '../self-contained-fixtures';
import { readDispatcherEnvCredentials, readTechnicianEnvCredentials } from './credentials';
import type { LoginFixture, ResetFixture, SetupState } from './types';

export const setupState: SetupState = {
  resetFixture: null,
  dispatcherFixture: null,
  technicianFixture: null,
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  createdUserIds: [],
};

export function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[reset-required-auth] skipped: ${reason}`);
}

export function setSetupFixtures(resetFixture: ResetFixture, dispatcherFixture: LoginFixture, technicianFixture: LoginFixture) {
  setupState.resetFixture = resetFixture;
  setupState.dispatcherFixture = dispatcherFixture;
  setupState.technicianFixture = technicianFixture;
}

export function getResetFixtureOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'reset-required fixture setup blocked');
  expect(setupState.resetFixture, 'reset-required fixture should be created by spec setup').not.toBeNull();
  return setupState.resetFixture as ResetFixture;
}

export function getDispatcherCredentialsOrSkip() {
  if (setupState.dispatcherFixture) {
    return {
      email: setupState.dispatcherFixture.email,
      password: setupState.dispatcherFixture.password,
    };
  }

  const credentials = readDispatcherEnvCredentials();
  test.skip(!credentials, 'Requires spec-created dispatcher fixture or valid dispatcher env credentials');
  return credentials as LoginCredentials;
}

export function getTechnicianCredentialsOrSkip() {
  if (setupState.technicianFixture) {
    return {
      email: setupState.technicianFixture.email,
      password: setupState.technicianFixture.password,
    };
  }

  const credentials = readTechnicianEnvCredentials();
  test.skip(!credentials, 'Requires spec-created technician fixture or valid technician env credentials');
  return credentials as LoginCredentials;
}
