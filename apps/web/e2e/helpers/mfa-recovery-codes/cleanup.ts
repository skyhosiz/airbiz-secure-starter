// RTE: Cleanup for MFA recovery code E2E fixtures.
// Boundary: deletes or deactivates only rows tracked by this test setup.
import { createMfaRecoveryCodePrismaClient } from './fixtures';
import { mfaRecoveryCodeState } from './state';

export async function cleanupMfaRecoveryCodeFixtures() {
  if (mfaRecoveryCodeState.createdUserIds.length === 0 && mfaRecoveryCodeState.createdBranchIds.length === 0) {
    mfaRecoveryCodeState.cleanup = 'not-needed';
    return;
  }

  const prisma = createMfaRecoveryCodePrismaClient();

  try {
    await prisma.mfaRecoveryCode.deleteMany({ where: { userId: { in: mfaRecoveryCodeState.createdUserIds } } });
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: mfaRecoveryCodeState.createdUserIds } },
          { entityId: { in: [...mfaRecoveryCodeState.createdUserIds, ...mfaRecoveryCodeState.createdBranchIds] } },
        ],
      },
    });
    await prisma.user.deleteMany({ where: { id: { in: mfaRecoveryCodeState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: mfaRecoveryCodeState.createdBranchIds } } });
    mfaRecoveryCodeState.cleanup = 'completed';
    mfaRecoveryCodeState.residue = 'none';
  } catch {
    try {
      await prisma.user.updateMany({ where: { id: { in: mfaRecoveryCodeState.createdUserIds } }, data: { isActive: false } });
      mfaRecoveryCodeState.cleanup = 'deactivated-users';
      mfaRecoveryCodeState.residue = 'created inactive auth fixtures may remain';
      console.warn('[mfa-recovery-codes] cleanup warning: created users were deactivated after delete failed');
    } catch {
      mfaRecoveryCodeState.cleanup = 'failed';
      mfaRecoveryCodeState.residue = 'created auth fixtures may remain';
      console.warn('[mfa-recovery-codes] cleanup warning: fixture cleanup failed');
    }
  } finally {
    await prisma.$disconnect();
  }
}
