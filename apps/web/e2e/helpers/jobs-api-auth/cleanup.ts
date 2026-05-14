// RTE: Cleanup for jobs API auth E2E fixtures.
// Boundary: deletes only rows tracked by this test setup.
import { createJobsApiPrismaClient } from './fixtures';
import { jobsApiAuthState } from './state';

async function deactivateCreatedUsers() {
  if (jobsApiAuthState.createdUserIds.length === 0) {
    return;
  }

  const prisma = createJobsApiPrismaClient();

  try {
    await prisma.user.updateMany({
      where: { id: { in: jobsApiAuthState.createdUserIds } },
      data: { isActive: false },
    });
  } catch {
    console.warn('[jobs-api-auth] cleanup warning: created users could not be deactivated');
  } finally {
    await prisma.$disconnect();
  }
}

export async function cleanupJobsApiAuthFixtures() {
  if (jobsApiAuthState.createdBranchIds.length === 0 && jobsApiAuthState.createdUserIds.length === 0) {
    jobsApiAuthState.cleanup = 'not-needed';
    return;
  }

  const prisma = createJobsApiPrismaClient();

  try {
    const createdEntityIds = [
      ...jobsApiAuthState.createdBranchIds,
      ...jobsApiAuthState.createdUserIds,
      ...jobsApiAuthState.createdCustomerIds,
      ...jobsApiAuthState.createdServiceLocationIds,
      ...jobsApiAuthState.createdAirconUnitIds,
      ...jobsApiAuthState.createdJobIds,
    ];

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: jobsApiAuthState.createdUserIds } },
          { entityId: { in: createdEntityIds } },
        ],
      },
    });
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: jobsApiAuthState.createdJobIds } } });
    const invoices = await prisma.invoice.findMany({ where: { jobId: { in: jobsApiAuthState.createdJobIds } }, select: { id: true } });
    const invoiceIds = invoices.map((invoice) => invoice.id);
    await prisma.payment.deleteMany({ where: { invoiceId: { in: invoiceIds } } });
    await prisma.invoice.deleteMany({ where: { id: { in: invoiceIds } } });
    await prisma.job.deleteMany({ where: { id: { in: jobsApiAuthState.createdJobIds } } });
    await prisma.airconUnit.deleteMany({ where: { id: { in: jobsApiAuthState.createdAirconUnitIds } } });
    await prisma.serviceLocation.deleteMany({ where: { id: { in: jobsApiAuthState.createdServiceLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: jobsApiAuthState.createdCustomerIds } } });
    await prisma.user.deleteMany({ where: { id: { in: jobsApiAuthState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: jobsApiAuthState.createdBranchIds } } });
    jobsApiAuthState.cleanup = 'completed';
    jobsApiAuthState.residue = 'none';
  } catch {
    jobsApiAuthState.cleanup = 'incomplete';
    jobsApiAuthState.residue = 'created fixture rows may remain';
    console.warn('[jobs-api-auth] cleanup warning: fixture delete was incomplete; created users will be deactivated');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}
