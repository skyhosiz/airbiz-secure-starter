// RTE: Cleanup for service jobs summary report E2E fixtures.
// Boundary: deletes only rows tracked by this test setup.
import { createReportsServiceJobsSummaryPrismaClient } from './fixtures';
import { reportsServiceJobsSummaryState } from './state';

async function deactivateCreatedUsers() {
  if (reportsServiceJobsSummaryState.createdUserIds.length === 0) {
    return;
  }

  const prisma = createReportsServiceJobsSummaryPrismaClient();

  try {
    await prisma.user.updateMany({
      where: { id: { in: reportsServiceJobsSummaryState.createdUserIds } },
      data: { isActive: false },
    });
  } catch {
    console.warn('[reports-service-jobs-summary] cleanup warning: created users could not be deactivated');
  } finally {
    await prisma.$disconnect();
  }
}

export async function cleanupReportsServiceJobsSummaryFixtures() {
  if (reportsServiceJobsSummaryState.createdBranchIds.length === 0 && reportsServiceJobsSummaryState.createdUserIds.length === 0) {
    reportsServiceJobsSummaryState.cleanup = 'not-needed';
    return;
  }

  const prisma = createReportsServiceJobsSummaryPrismaClient();

  try {
    const createdEntityIds = [
      ...reportsServiceJobsSummaryState.createdBranchIds,
      ...reportsServiceJobsSummaryState.createdUserIds,
      ...reportsServiceJobsSummaryState.createdCustomerIds,
      ...reportsServiceJobsSummaryState.createdServiceLocationIds,
      ...reportsServiceJobsSummaryState.createdAirconUnitIds,
      ...reportsServiceJobsSummaryState.createdJobIds,
    ];

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: reportsServiceJobsSummaryState.createdUserIds } },
          { entityId: { in: createdEntityIds } },
        ],
      },
    });
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: reportsServiceJobsSummaryState.createdJobIds } } });
    const invoices = await prisma.invoice.findMany({ where: { jobId: { in: reportsServiceJobsSummaryState.createdJobIds } }, select: { id: true } });
    const invoiceIds = invoices.map((invoice) => invoice.id);
    await prisma.payment.deleteMany({ where: { invoiceId: { in: invoiceIds } } });
    await prisma.invoice.deleteMany({ where: { id: { in: invoiceIds } } });
    await prisma.job.deleteMany({ where: { id: { in: reportsServiceJobsSummaryState.createdJobIds } } });
    await prisma.airconUnit.deleteMany({ where: { id: { in: reportsServiceJobsSummaryState.createdAirconUnitIds } } });
    await prisma.serviceLocation.deleteMany({ where: { id: { in: reportsServiceJobsSummaryState.createdServiceLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: reportsServiceJobsSummaryState.createdCustomerIds } } });
    await prisma.user.deleteMany({ where: { id: { in: reportsServiceJobsSummaryState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: reportsServiceJobsSummaryState.createdBranchIds } } });
    reportsServiceJobsSummaryState.cleanup = 'completed';
  } catch {
    reportsServiceJobsSummaryState.cleanup = 'incomplete';
    console.warn('[reports-service-jobs-summary] cleanup warning: fixture delete was incomplete');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}
