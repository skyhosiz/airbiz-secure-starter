// RTE: Cleanup for MFA setup UI E2E fixtures.
// Boundary: deletes or deactivates only rows tracked by this test setup.
import { createMfaSetupUiPrismaClient } from './fixtures';
import { mfaSetupUiState } from './state';

export async function cleanupMfaSetupUiFixtures() {
  if (mfaSetupUiState.createdUserIds.length === 0) {
    mfaSetupUiState.cleanup = 'not-needed';
    return;
  }

  const prisma = createMfaSetupUiPrismaClient();

  try {
    await prisma.user.deleteMany({ where: { id: { in: mfaSetupUiState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: mfaSetupUiState.createdBranchIds } } });
    mfaSetupUiState.cleanup = 'completed';
    mfaSetupUiState.residue = 'none';
  } catch {
    try {
      await prisma.user.updateMany({
        where: { id: { in: mfaSetupUiState.createdUserIds } },
        data: { isActive: false },
      });
      mfaSetupUiState.cleanup = 'deactivated-users';
      mfaSetupUiState.residue = 'created inactive auth fixtures may remain';
      console.warn('[mfa-setup-ui] cleanup warning: created users were deactivated after delete failed');
    } catch {
      mfaSetupUiState.cleanup = 'failed';
      mfaSetupUiState.residue = 'created auth fixtures may remain';
      console.warn('[mfa-setup-ui] cleanup warning: fixture cleanup failed');
    }
  } finally {
    await prisma.$disconnect();
  }
}
