// RTE: Reset-required auth E2E cleanup.
// Boundary: removes only unique safety-gated fixture users/audit rows.
import { createPrismaClient } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';

export async function cleanupResetRequiredAuthFixtures() {
  if (setupState.createdUserIds.length === 0) {
    setupState.cleanup = 'not-needed';
    return;
  }

  let prisma: PrismaClientLike | null = null;

  try {
    prisma = createPrismaClient<PrismaClientLike>();
    await prisma.auditLog.deleteMany({
      where: {
        OR: setupState.createdUserIds.flatMap((userId) => [{ entityType: 'User' as const, entityId: userId }, { userId }]),
      },
    });

    for (const userId of setupState.createdUserIds) {
      await prisma.user.delete({ where: { id: userId } });
    }

    setupState.cleanup = 'deleted-unique-users';
    setupState.residue = 'none';
  } catch {
    try {
      if (prisma) {
        for (const userId of setupState.createdUserIds) {
          await prisma.user.update({ where: { id: userId }, data: { isActive: false } });
        }
        setupState.cleanup = 'deactivated-unique-users';
        setupState.residue = 'unique inactive auth fixtures may remain';
        console.warn('[reset-required-auth] cleanup: unique fixtures deactivated after delete failed');
        return;
      }

      setupState.cleanup = 'failed';
      setupState.residue = 'unique auth fixtures may remain';
      console.warn('[reset-required-auth] cleanup: prisma unavailable for fixture cleanup');
    } catch {
      setupState.cleanup = 'failed';
      setupState.residue = 'unique auth fixtures may remain';
      console.warn('[reset-required-auth] cleanup: unique fixture cleanup failed');
    }
  } finally {
    if (prisma) {
      try {
        await prisma.$disconnect();
      } catch {
        console.warn('[reset-required-auth] cleanup: prisma disconnect failed');
      }
    }
  }
}
