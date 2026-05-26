// RTE: Fixture cleanup for staff invoice UI payment review E2E.
// Boundary: preserves existing fallback deactivation behavior and cleanup warning.
import { deleteCreatedPaymentFixtureRows } from '../payment-e2e-fixture-factory';
import { createPrismaClient } from '../self-contained-fixtures';
import { invoicesUiState } from './state';
import type { InvoicesUiPrismaClientLike } from './types';

async function deactivateCreatedUsers() {
  if (invoicesUiState.createdUserIds.length === 0) {
    return;
  }

  const prisma = createPrismaClient<InvoicesUiPrismaClientLike>();

  try {
    await prisma.user.updateMany({
      where: { id: { in: invoicesUiState.createdUserIds } },
      data: { isActive: false },
    });
  } catch {
    console.warn('[invoices-ui] cleanup warning: created users could not be deactivated');
  } finally {
    await prisma.$disconnect();
  }
}

export async function teardownInvoicesUiFixtures() {
  const prisma = createPrismaClient<InvoicesUiPrismaClientLike>();

  try {
    await deleteCreatedPaymentFixtureRows(prisma, invoicesUiState, {
      deleteAuditLogs: true,
      deleteJobPhotos: true,
      deleteNotificationEvents: true,
      includePaymentsByInvoice: true,
    });
    invoicesUiState.cleanup = 'completed';
    invoicesUiState.residue = 'none';
  } catch {
    invoicesUiState.cleanup = 'incomplete';
    invoicesUiState.residue = 'created fixture rows may remain';
    console.warn('[invoices-ui] cleanup warning: fixture delete was incomplete; created users will be deactivated');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}

export async function cleanupInvoicesUiFixtures() {
  if (invoicesUiState.createdBranchIds.length === 0 && invoicesUiState.createdUserIds.length === 0) {
    invoicesUiState.cleanup = 'not-needed';
    return;
  }

  await teardownInvoicesUiFixtures();
}
