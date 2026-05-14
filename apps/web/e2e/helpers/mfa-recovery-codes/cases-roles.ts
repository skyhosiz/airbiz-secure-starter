// RTE: Non-privileged role login case for MFA recovery E2E.
// Boundary: preserves dispatcher/technician password-only login behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { expectNormalAuthCookie, getSetCookieHeaders, isAuthIdentity } from './assertions';
import { getMfaRecoveryCodeFixtureOrSkip, mfaRecoveryCodeState } from './state';

export async function dispatcherAndTechnicianLoginRemainsUnchanged(request: APIRequestContext) {
  const dispatcher = getMfaRecoveryCodeFixtureOrSkip(mfaRecoveryCodeState.dispatcher, 'dispatcher');
  const technician = getMfaRecoveryCodeFixtureOrSkip(mfaRecoveryCodeState.technician, 'technician');
  const apiURL = getApiURL();

  for (const [role, credentials] of [
    ['DISPATCHER', dispatcher],
    ['TECHNICIAN', technician],
  ] as const) {
    const response = await request.post(`${apiURL}/auth/login`, {
      data: {
        email: credentials.email,
        password: credentials.password,
      },
    });
    expect(response.status(), `${role} login should remain password-only`).toBe(200);
    expectNormalAuthCookie(getSetCookieHeaders(response), `${role} login`);
    const payload: unknown = await response.json();
    expect(isAuthIdentity(payload), `${role} login should return identity`).toBeTruthy();

    if (isAuthIdentity(payload)) {
      expect(payload.role).toBe(role);
      expect(payload.branchId).toBe(mfaRecoveryCodeState.branchId);
    }
  }
}
