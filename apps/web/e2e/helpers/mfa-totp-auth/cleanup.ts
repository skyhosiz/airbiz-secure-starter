// RTE: MFA TOTP auth E2E cleanup.
// Boundary: removes only unique safety-gated fixture users/branches/audit rows.
import { createMfaTotpPrismaClient } from './prisma';
import { setupState } from './state';

export async function cleanupMfaTotpAuthFixtures() {
  if (setupState.createdUserIds.length === 0 && setupState.createdBranchIds.length === 0) {
    setupState.cleanup = 'not-needed';
    return;
  }

  const prisma = createMfaTotpPrismaClient();

  try {
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: setupState.createdUserIds } },
          { entityId: { in: [...setupState.createdUserIds, ...setupState.createdBranchIds] } },
        ],
      },
    });
    await prisma.user.deleteMany({ where: { id: { in: setupState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: setupState.createdBranchIds } } });
    setupState.cleanup = 'completed';
    setupState.residue = 'none';
  } catch {
    try {
      await prisma.user.updateMany({
        where: { id: { in: setupState.createdUserIds } },
        data: { isActive: false },
      });
      setupState.cleanup = 'deactivated-users';
      setupState.residue = 'created inactive auth fixtures may remain';
      console.warn('[mfa-totp-auth] cleanup warning: created users were deactivated after delete failed');
    } catch {
      setupState.cleanup = 'failed';
      setupState.residue = 'created auth fixtures may remain';
      console.warn('[mfa-totp-auth] cleanup warning: fixture cleanup failed');
    }
  } finally {
    await prisma.$disconnect();
  }
}
