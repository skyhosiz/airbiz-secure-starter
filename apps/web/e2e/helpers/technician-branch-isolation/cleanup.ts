// RTE: Cleanup for SEC-01 technician branch-isolation E2E fixtures.
// Boundary: deletes only rows tracked by this setup.
import { createTechnicianBranchIsolationPrismaClient } from './fixtures';
import { technicianBranchIsolationState } from './state';

async function deactivateCreatedUsers() {
  if (technicianBranchIsolationState.createdUserIds.length === 0) {
    return;
  }

  const prisma = createTechnicianBranchIsolationPrismaClient();
  try {
    await prisma.user.updateMany({
      where: { id: { in: technicianBranchIsolationState.createdUserIds } },
      data: { isActive: false },
    });
  } catch {
    console.warn('[technician-branch-isolation] cleanup warning: created users could not be deactivated');
  } finally {
    await prisma.$disconnect();
  }
}

export async function cleanupTechnicianBranchIsolationFixtures() {
  if (technicianBranchIsolationState.createdBranchIds.length === 0 && technicianBranchIsolationState.createdUserIds.length === 0) {
    technicianBranchIsolationState.cleanup = 'not-needed';
    return;
  }

  const prisma = createTechnicianBranchIsolationPrismaClient();
  try {
    const entityIds = [
      ...technicianBranchIsolationState.createdBranchIds,
      ...technicianBranchIsolationState.createdUserIds,
      ...technicianBranchIsolationState.createdCustomerIds,
      ...technicianBranchIsolationState.createdServiceLocationIds,
      ...technicianBranchIsolationState.createdAirconUnitIds,
      ...technicianBranchIsolationState.createdJobIds,
    ];

    await prisma.auditLog.deleteMany({
      where: { OR: [{ userId: { in: technicianBranchIsolationState.createdUserIds } }, { entityId: { in: entityIds } }] },
    });
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: technicianBranchIsolationState.createdJobIds } } });
    await prisma.job.deleteMany({ where: { id: { in: technicianBranchIsolationState.createdJobIds } } });
    await prisma.airconUnit.deleteMany({ where: { id: { in: technicianBranchIsolationState.createdAirconUnitIds } } });
    await prisma.serviceLocation.deleteMany({ where: { id: { in: technicianBranchIsolationState.createdServiceLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: technicianBranchIsolationState.createdCustomerIds } } });
    await prisma.user.deleteMany({ where: { id: { in: technicianBranchIsolationState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: technicianBranchIsolationState.createdBranchIds } } });
    technicianBranchIsolationState.cleanup = 'completed';
    technicianBranchIsolationState.residue = 'none';
  } catch {
    technicianBranchIsolationState.cleanup = 'incomplete';
    technicianBranchIsolationState.residue = 'created fixture rows may remain';
    console.warn('[technician-branch-isolation] cleanup warning: fixture delete was incomplete');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}
