// RTE: MFA TOTP auth E2E login assertions.
// Boundary: verifies auth responses only; never logs credentials or cookies.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { formatSafeApiBody, parseJsonBody } from './body';
import { expectNormalAuthCookie, getSetCookieHeaders } from './cookies';
import { isAuthIdentity } from './payloads';
import { setupState } from './state';
import type { LoginCredentials, UserRole } from './types';

export async function loginAndExpectRole(request: APIRequestContext, credentials: LoginCredentials, role: UserRole) {
  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: credentials.email,
      password: credentials.password,
    },
  });
  const responseBodyText = await response.text();

  expect(
    response.status(),
    `POST /auth/login should authenticate ${role} fixture; received ${response.status()} ${formatSafeApiBody(responseBodyText)}`,
  ).toBe(200);
  expectNormalAuthCookie(getSetCookieHeaders(response), `${role} login`);

  const payload: unknown = parseJsonBody(responseBodyText);
  expect(isAuthIdentity(payload), `${role} login should return identity`).toBeTruthy();

  if (isAuthIdentity(payload)) {
    expect(payload.role).toBe(role);
    expect(payload.branchId).toBe(setupState.branchId);
  }

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(200);
}
