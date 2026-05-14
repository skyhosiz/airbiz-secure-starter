// RTE: MFA TOTP setup and encrypted storage case body.
// Boundary: verifies setup/enable flow without logging plaintext secrets or codes.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { loginAndExpectRole } from './auth';
import { isTotpSetupPayload } from './payloads';
import { createMfaTotpPrismaClient } from './prisma';
import { getOwnerFixtureOrSkip } from './state';
import { generateTotpCode } from './totp';

export async function enableOwnerMfaAndAssertEncryptedStorage(request: APIRequestContext) {
  const owner = getOwnerFixtureOrSkip();
  const apiURL = getApiURL();
  await loginAndExpectRole(request, owner, 'OWNER');

  const setupResponse = await request.post(`${apiURL}/auth/mfa/totp/setup`);
  expect(setupResponse.status()).toBe(200);
  const setupPayload: unknown = await setupResponse.json();
  expect(isTotpSetupPayload(setupPayload), 'setup should return secret and otpauthUrl').toBeTruthy();

  if (!isTotpSetupPayload(setupPayload)) {
    return;
  }

  expect(setupPayload.otpauthUrl.startsWith('otpauth://totp/'), 'setup should return a TOTP otpauth URL').toBeTruthy();
  const enableResponse = await request.post(`${apiURL}/auth/mfa/totp/enable`, {
    data: {
      secret: setupPayload.secret,
      totpCode: await generateTotpCode(setupPayload.secret),
    },
  });
  expect(enableResponse.status()).toBe(200);
  await expect(enableResponse).toBeOK();
  owner.totpSecret = setupPayload.secret;

  const prisma = createMfaTotpPrismaClient();
  try {
    const user = await prisma.user.findUnique({
      where: { id: owner.userId },
      select: {
        mfaEnabled: true,
        mfaTotpSecretEncrypted: true,
        mfaTotpVerifiedAt: true,
      },
    });
    expect(user?.mfaEnabled).toBe(true);
    expect(user?.mfaTotpSecretEncrypted, 'encrypted TOTP secret should be stored').toBeTruthy();
    expect(user?.mfaTotpVerifiedAt, 'TOTP verified timestamp should be stored').toBeTruthy();
    expect(user?.mfaTotpSecretEncrypted === setupPayload.secret, 'encrypted field must not equal plaintext secret').toBeFalsy();
    expect(
      user?.mfaTotpSecretEncrypted?.includes(setupPayload.secret),
      'encrypted field must not contain plaintext secret',
    ).toBeFalsy();
  } finally {
    await prisma.$disconnect();
  }
}
