// RTE: Database assertions for MFA recovery code E2E.
// Boundary: verifies hashed-only storage; never prints recovery code values.
import { expect } from '@playwright/test';
import { RECOVERY_CODE_COUNT } from './constants';
import { createMfaRecoveryCodePrismaClient } from './fixtures';

export async function expectRecoveryCodesStoredHashedOnly(userId: string, recoveryCodes: string[]) {
  const prisma = createMfaRecoveryCodePrismaClient();

  try {
    const storedCodes = await prisma.mfaRecoveryCode.findMany({
      where: { userId },
      select: { codeHash: true, usedAt: true },
      orderBy: { createdAt: 'asc' },
    });
    expect(storedCodes).toHaveLength(RECOVERY_CODE_COUNT);
    expect(storedCodes.every((record) => record.codeHash.startsWith('$argon2id$'))).toBeTruthy();
    expect(storedCodes.every((record) => record.usedAt === null)).toBeTruthy();
    expect(
      storedCodes.some((record) => recoveryCodes.some((code) => record.codeHash.includes(code))),
      'stored recovery hashes must not include plaintext codes',
    ).toBeFalsy();
  } finally {
    await prisma.$disconnect();
  }
}
