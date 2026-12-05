import { expect, test } from '@playwright/test';
import * as argon2 from '../../../../api/node_modules/argon2';
import { requireLocalDatabaseUrl } from '../safety-gate';
import { uniqueRandomSuffix } from './fixture-identity';
import { createPrismaClient } from './prisma';
import type { SecondaryTechnicianFixture } from './types';

async function hashPassword(password: string) {
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  if (!passwordHash.startsWith('$argon2id$')) {
    throw new Error('password hash unavailable');
  }

  return passwordHash;
}

export async function createSecondaryTechnicianFixture(branchId: string): Promise<SecondaryTechnicianFixture> {
  expect(branchId, 'secondary technician fixture requires a primary technician branchId').toBeTruthy();

  const blocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);
  if (blocker) {
    test.skip(true, blocker);
    throw new Error(blocker);
  }

  const suffix = uniqueRandomSuffix();
  const prisma = createPrismaClient();

  try {
    const user = await prisma.user.create({
      data: {
        branchId,
        fullName: `E2E Secondary Technician ${suffix}`,
        email: `technician-secondary-e2e-${suffix}@example.com`,
        passwordHash: await hashPassword(`Secondary-${suffix}-Aa1!`),
        passwordResetRequired: false,
        passwordChangedAt: null,
        passwordResetRequiredAt: null,
        passwordResetExpiresAt: null,
        role: 'TECHNICIAN',
        isActive: true,
      },
      select: { id: true },
    });

    return { userId: user.id, branchId };
  } finally {
    await prisma.$disconnect();
  }
}

export async function deleteSecondaryTechnicianFixture(fixture: SecondaryTechnicianFixture | null): Promise<void> {
  if (!fixture) {
    return;
  }

  const prisma = createPrismaClient();

  try {
    await prisma.auditLog.deleteMany({
      where: {
        OR: [{ userId: fixture.userId }, { entityId: fixture.userId }],
      },
    });
    await prisma.user.deleteMany({ where: { id: fixture.userId } });
  } catch {
    console.warn('[test-fixtures] cleanup warning: secondary technician fixture cleanup was incomplete');
  } finally {
    await prisma.$disconnect();
  }
}
