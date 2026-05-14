// RTE: Cleanup for reminders API auth E2E fixtures.
// Boundary: deletes only rows tracked by this test setup.
import { createPrismaClient } from '../self-contained-fixtures';
import { remindersApiAuthState } from './state';
import type { PrismaClientLike } from './types';

async function deactivateCreatedUsers() {
  if (remindersApiAuthState.createdUserIds.length === 0) {
    return;
  }

  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.user.updateMany({
      where: { id: { in: remindersApiAuthState.createdUserIds } },
      data: { isActive: false },
    });
  } catch {
    console.warn('[reminders-api-auth] cleanup warning: created users could not be deactivated');
  } finally {
    await prisma.$disconnect();
  }
}

export async function cleanupRemindersApiAuthFixtures() {
  if (remindersApiAuthState.createdBranchIds.length === 0 && remindersApiAuthState.createdUserIds.length === 0) {
    remindersApiAuthState.cleanup = 'not-needed';
    return;
  }

  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const createdEntityIds = [
      ...remindersApiAuthState.createdBranchIds,
      ...remindersApiAuthState.createdUserIds,
      ...remindersApiAuthState.createdCustomerIds,
      ...remindersApiAuthState.createdServiceLocationIds,
      ...remindersApiAuthState.createdJobIds,
      ...remindersApiAuthState.createdInvoiceIds,
    ];

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: remindersApiAuthState.createdUserIds } },
          { entityId: { in: createdEntityIds } },
        ],
      },
    });
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: remindersApiAuthState.createdJobIds } } });
    await prisma.payment.deleteMany({ where: { invoiceId: { in: remindersApiAuthState.createdInvoiceIds } } });
    await prisma.invoice.deleteMany({ where: { id: { in: remindersApiAuthState.createdInvoiceIds } } });
    await prisma.job.deleteMany({ where: { id: { in: remindersApiAuthState.createdJobIds } } });
    await prisma.serviceLocation.deleteMany({ where: { id: { in: remindersApiAuthState.createdServiceLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: remindersApiAuthState.createdCustomerIds } } });
    await prisma.user.deleteMany({ where: { id: { in: remindersApiAuthState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: remindersApiAuthState.createdBranchIds } } });
    remindersApiAuthState.cleanup = 'completed';
    remindersApiAuthState.residue = 'none';
  } catch {
    remindersApiAuthState.cleanup = 'incomplete';
    remindersApiAuthState.residue = 'created fixture rows may remain';
    console.warn('[reminders-api-auth] cleanup warning: fixture delete was incomplete; created users will be deactivated');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}
