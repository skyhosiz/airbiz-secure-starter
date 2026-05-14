// RTE: Reset-required auth E2E normal role login assertions.
// Boundary: verifies dispatcher/technician unaffected login behavior only.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import type { LoginCredentials } from '../self-contained-fixtures';
import { RESET_OWNER_BRANCH_ID } from './constants';
import { isNormalAuthCookieSetHeader } from './cookies';
import { isAuthIdentity, isResetRequiredPayload } from './payloads';
import type { UserRole } from './types';

export async function loginAndExpectRole(request: APIRequestContext, credentials: LoginCredentials, role: UserRole) {
  const apiURL = getApiURL();
  const loginResponse = await request.post(`${apiURL}/auth/login`, {
    data: { email: credentials.email, password: credentials.password },
  });

  expect(loginResponse.status()).toBe(200);
  expect(
    loginResponse
      .headersArray()
      .some((header) => header.name.toLowerCase() === 'set-cookie' && isNormalAuthCookieSetHeader(header.value)),
    `${role} login should issue a normal auth session cookie`,
  ).toBeTruthy();

  const loginPayload: unknown = await loginResponse.json();
  expect(isResetRequiredPayload(loginPayload), `${role} login should not return resetRequired`).toBeFalsy();
  expect(isAuthIdentity(loginPayload), `${role} login should return an auth identity`).toBeTruthy();

  if (isAuthIdentity(loginPayload)) {
    expect(loginPayload.role).toBe(role);
    expect(loginPayload.branchId).toBe(RESET_OWNER_BRANCH_ID);
  }

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(200);
  const mePayload: unknown = await meResponse.json();
  expect(isAuthIdentity(mePayload), `${role} /auth/me should return an auth identity`).toBeTruthy();

  if (isAuthIdentity(mePayload)) {
    expect(mePayload.role).toBe(role);
    expect(mePayload.branchId).toBe(RESET_OWNER_BRANCH_ID);
  }
}
