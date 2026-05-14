// RTE: Reset-required priority case for MFA recovery code login.
// Boundary: preserves reset-required precedence over recovery codes.
import { expect, test, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { expectNoNormalAuthCookie, getSetCookieHeaders, isMfaRequiredPayload, isResetRequiredPayload } from './assertions';
import { markOwnerResetRequired } from './reset';
import { getMfaRecoveryCodeFixtureOrSkip, mfaRecoveryCodeState } from './state';

export async function resetRequiredStillTakesPriorityOverMfaRecoveryCodes(request: APIRequestContext) {
  const owner = getMfaRecoveryCodeFixtureOrSkip(mfaRecoveryCodeState.owner, 'owner');
  test.skip(mfaRecoveryCodeState.ownerRecoveryCodes.length < 2, 'owner recovery codes were not generated');

  await markOwnerResetRequired(owner);

  const response = await request.post(`${getApiURL()}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      recoveryCode: mfaRecoveryCodeState.ownerRecoveryCodes[1],
    },
  });
  expect(response.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), 'reset-required MFA recovery owner login');

  const payload: unknown = await response.json();
  expect(isResetRequiredPayload(payload), 'reset-required should take priority over MFA recovery code').toBeTruthy();
  expect(isMfaRequiredPayload(payload), 'reset-required login should not return mfaRequired').toBeFalsy();
}
