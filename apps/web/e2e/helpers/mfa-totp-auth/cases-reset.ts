// RTE: MFA TOTP reset-required priority case body.
// Boundary: verifies reset-required precedence without changing MFA behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { RESET_EXPIRES_MS } from './constants';
import { expectNoNormalAuthCookie, getSetCookieHeaders } from './cookies';
import { isMfaRequiredPayload, isResetRequiredPayload } from './payloads';
import { createMfaTotpPrismaClient } from './prisma';
import { getEnabledOwnerFixtureOrSkip } from './state';

export async function preferResetRequiredOverMfaChallenge(request: APIRequestContext) {
  const owner = getEnabledOwnerFixtureOrSkip();
  const prisma = createMfaTotpPrismaClient();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESET_EXPIRES_MS);

  try {
    const updated = await prisma.user.updateMany({
      where: { id: owner.userId, passwordResetRequired: false },
      data: {
        passwordResetRequired: true,
        passwordResetRequiredAt: now,
        passwordResetExpiresAt: expiresAt,
        passwordChangedAt: null,
      },
    });
    expect(updated.count).toBe(1);
  } finally {
    await prisma.$disconnect();
  }

  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: { email: owner.email, password: owner.password },
  });
  expect(response.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), 'reset-required MFA owner login');

  const payload: unknown = await response.json();
  expect(isResetRequiredPayload(payload), 'reset-required should take priority over MFA').toBeTruthy();
  expect(isMfaRequiredPayload(payload), 'reset-required login should not return mfaRequired').toBeFalsy();
}
