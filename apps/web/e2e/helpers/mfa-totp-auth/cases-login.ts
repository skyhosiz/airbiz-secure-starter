// RTE: MFA TOTP API login case bodies.
// Boundary: verifies MFA challenge/session behavior without logging credentials, secrets, codes, or cookies.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { expectNoNormalAuthCookie, expectNormalAuthCookie, getSetCookieHeaders } from './cookies';
import { isAuthIdentity, isMfaRequiredPayload } from './payloads';
import { getEnabledOwnerFixtureOrSkip, setupState } from './state';
import { generateTotpCode, makeInvalidTotpCode } from './totp';

export async function requireMfaForPasswordOnlyOwnerLogin(request: APIRequestContext) {
  const owner = getEnabledOwnerFixtureOrSkip();
  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: { email: owner.email, password: owner.password },
  });

  expect(response.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), 'password-only MFA login');
  const payload: unknown = await response.json();
  expect(isMfaRequiredPayload(payload), 'password-only MFA login should return mfaRequired').toBeTruthy();

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(401);
}

export async function rejectInvalidOwnerTotpLogin(request: APIRequestContext) {
  const owner = getEnabledOwnerFixtureOrSkip();
  const apiURL = getApiURL();
  const validCode = await generateTotpCode(owner.totpSecret);
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      totpCode: makeInvalidTotpCode(validCode),
    },
  });

  expect(response.status()).toBe(401);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), 'invalid TOTP login');

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(401);
}

export async function acceptValidOwnerTotpLogin(request: APIRequestContext) {
  const owner = getEnabledOwnerFixtureOrSkip();
  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      totpCode: await generateTotpCode(owner.totpSecret),
    },
  });

  expect(response.status()).toBe(200);
  expectNormalAuthCookie(getSetCookieHeaders(response), 'valid TOTP login');

  const payload: unknown = await response.json();
  expect(isAuthIdentity(payload), 'valid TOTP login should return identity').toBeTruthy();

  if (isAuthIdentity(payload)) {
    expect(payload.role).toBe('OWNER');
    expect(payload.branchId).toBe(setupState.branchId);
  }

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(200);
}
