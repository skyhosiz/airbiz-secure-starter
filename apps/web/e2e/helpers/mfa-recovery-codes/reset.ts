// RTE: Reset-required fixture mutation for MFA recovery code E2E.
// Boundary: toggles only the spec-created owner fixture.
import { expect } from '@playwright/test';
import { RESET_EXPIRES_MS } from './constants';
import { createMfaRecoveryCodePrismaClient } from './fixtures';
import type { FixtureCredentials } from './types';

export async function markOwnerResetRequired(owner: FixtureCredentials) {
  const prisma = createMfaRecoveryCodePrismaClient();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESET_EXPIRES_MS);

  try {
    const updated = await prisma.user.updateMany({
      where: {
        id: owner.userId,
        passwordResetRequired: false,
      },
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
}
