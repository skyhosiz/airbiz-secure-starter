// RTE: Reset-required auth E2E setup flow.
// Boundary: safety-gated local/dev fixture setup only; no production auth bypass.
import type { APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { createPrismaClient } from '../self-contained-fixtures';
import { RESET_EXPIRES_MS } from './constants';
import type { PrismaClientLike, PrismaTransaction } from './prisma-types';
import { assertFixtureSafetyGate } from './safety';
import { setSetupBlocker, setupState } from './state';
import { parseAuthSetCookie } from './cookies';
import { createResetRequiredAuthUsers } from './setup-users';

export async function setupResetRequiredAuthFixtures(request: APIRequestContext) {
  const safetyBlocker = await assertFixtureSafetyGate();

  if (safetyBlocker) {
    setSetupBlocker(safetyBlocker);
    return;
  }

  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const users = await createResetRequiredAuthUsers(prisma);
    if (!users) {
      return;
    }

    const resetFixture = setupState.resetFixture;
    if (!resetFixture) {
      setSetupBlocker('owner-fixture-missing');
      return;
    }

    const loginResponse = await request.post(`${getApiURL()}/auth/login`, {
      data: { email: users.identity.email, password: users.identity.temporaryPassword },
    });
    if (!loginResponse.ok()) {
      setSetupBlocker('pre-flip-owner-login-failed');
      return;
    }

    const parsedCookie = parseAuthSetCookie(
      loginResponse.headersArray().filter((header) => header.name.toLowerCase() === 'set-cookie').map((header) => header.value),
    );
    const now = new Date();
    const expiresAt = new Date(now.getTime() + RESET_EXPIRES_MS);
    const updateCount = await prisma.$transaction(async (transaction: PrismaTransaction) => {
      const updated = await transaction.user.updateMany({
        where: { id: users.owner.id, passwordResetRequired: false },
        data: { passwordResetRequired: true, passwordResetRequiredAt: now, passwordResetExpiresAt: expiresAt, passwordChangedAt: null },
      });
      return updated.count;
    });

    if (updateCount !== 1) {
      setSetupBlocker('owner-flip-failed');
      return;
    }

    resetFixture.staleCookieHeader = parsedCookie.staleCookieHeader;
    resetFixture.staleCookieBrowserValue = parsedCookie.staleCookieBrowserValue;
  } catch {
    setSetupBlocker('db-hash-access-blocked');
  } finally {
    await prisma.$disconnect();
  }
}
