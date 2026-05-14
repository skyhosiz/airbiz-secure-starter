// RTE: Recovery-code login behavior case.
// Boundary: preserves one-time use and invalid-code cookie behavior.
import { expect, test, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import {
  expectNoNormalAuthCookie,
  expectNormalAuthCookie,
  getSetCookieHeaders,
  isAuthIdentity,
  isMfaRequiredPayload,
  isRecoveryStatusPayload,
} from './assertions';
import { RECOVERY_CODE_COUNT } from './constants';
import { getMfaRecoveryCodeFixtureOrSkip, mfaRecoveryCodeState } from './state';

export async function recoveryCodeLoginSucceedsOnceAndInvalidFails(request: APIRequestContext) {
  const owner = getMfaRecoveryCodeFixtureOrSkip(mfaRecoveryCodeState.owner, 'owner');
  test.skip(mfaRecoveryCodeState.ownerRecoveryCodes.length === 0, 'owner recovery codes were not generated');
  const apiURL = getApiURL();

  const passwordOnlyResponse = await request.post(`${apiURL}/auth/login`, {
    data: { email: owner.email, password: owner.password },
  });
  expect(passwordOnlyResponse.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(passwordOnlyResponse), 'password-only MFA recovery owner login');
  const passwordOnlyPayload: unknown = await passwordOnlyResponse.json();
  expect(isMfaRequiredPayload(passwordOnlyPayload), 'password-only MFA login should return mfaRequired').toBeTruthy();

  const validRecoveryResponse = await request.post(`${apiURL}/auth/login`, {
    data: { email: owner.email, password: owner.password, recoveryCode: mfaRecoveryCodeState.ownerRecoveryCodes[0] },
  });
  expect(validRecoveryResponse.status()).toBe(200);
  expectNormalAuthCookie(getSetCookieHeaders(validRecoveryResponse), 'valid recovery code login');
  const validRecoveryPayload: unknown = await validRecoveryResponse.json();
  expect(isAuthIdentity(validRecoveryPayload), 'valid recovery code login should return identity').toBeTruthy();

  const statusResponse = await request.get(`${apiURL}/auth/mfa/recovery-codes/status`);
  expect(statusResponse.status()).toBe(200);
  const statusPayload: unknown = await statusResponse.json();
  expect(isRecoveryStatusPayload(statusPayload), 'status endpoint should return unusedCount after use').toBeTruthy();
  if (isRecoveryStatusPayload(statusPayload)) {
    expect(statusPayload.unusedCount).toBe(RECOVERY_CODE_COUNT - 1);
  }

  await expectRecoveryLoginRejected(request, apiURL, owner.email, owner.password, mfaRecoveryCodeState.ownerRecoveryCodes[0], 'reused recovery code login');
  await expectRecoveryLoginRejected(request, apiURL, owner.email, owner.password, 'AAAAA-AAAAA-AAAAA-AAAAA', 'invalid recovery code login');
}

async function expectRecoveryLoginRejected(
  request: APIRequestContext,
  apiURL: string,
  email: string,
  password: string,
  recoveryCode: string,
  context: string,
) {
  const response = await request.post(`${apiURL}/auth/login`, { data: { email, password, recoveryCode } });
  expect(response.status()).toBe(401);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), context);
}
