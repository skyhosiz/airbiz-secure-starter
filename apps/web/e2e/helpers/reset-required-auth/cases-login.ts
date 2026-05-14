// RTE: Reset-required login challenge case body.
// Boundary: asserts challenge response and cookie behavior only.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { expectNoNormalAuthCookie } from './cookies';
import { isResetRequiredPayload } from './payloads';
import { getResetFixtureOrSkip } from './state';

export async function rejectResetRequiredLoginChallenge(request: APIRequestContext) {
  const fixture = getResetFixtureOrSkip();
  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: { email: fixture.email, password: fixture.temporaryPassword },
  });

  expect(response.status()).toBe(200);

  const payload: unknown = await response.json();
  expect(isResetRequiredPayload(payload), 'reset-required login should return the reset challenge payload').toBeTruthy();

  if (!isResetRequiredPayload(payload)) {
    return;
  }

  expect(payload.email).toBe(fixture.email.toLowerCase());
  expect(Number.isNaN(new Date(payload.passwordResetExpiresAt).getTime()), 'reset expiry should be a valid timestamp').toBeFalsy();

  const setCookieHeaders = response.headersArray().filter((header) => header.name.toLowerCase() === 'set-cookie').map((header) => header.value);
  expectNoNormalAuthCookie(setCookieHeaders, 'reset-required login challenge');

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(401);
}
