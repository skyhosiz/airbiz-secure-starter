// RTE: Fixture cleanup for pending payment review queue E2E.
// Boundary: deletes only rows recorded by the local fixture state.
import { deleteCreatedPaymentFixtureRows } from '../payment-e2e-fixture-factory';
import { createPrismaClient } from '../self-contained-fixtures';
import { pendingPaymentReviewQueueState } from './state';
import type { PendingPaymentReviewPrismaClientLike } from './types';

async function cleanupFixtures() {
  const prisma = createPrismaClient<PendingPaymentReviewPrismaClientLike>();

  try {
    await deleteCreatedPaymentFixtureRows(prisma, pendingPaymentReviewQueueState, {
      deleteNotificationEvents: true,
      deletePaymentIntents: true,
    });
    pendingPaymentReviewQueueState.cleanup = 'completed';
  } catch {
    pendingPaymentReviewQueueState.cleanup = 'incomplete';
    await prisma.user
      .updateMany({ where: { id: { in: pendingPaymentReviewQueueState.createdUserIds } }, data: { isActive: false } })
      .catch(() => undefined);
  } finally {
    await prisma.$disconnect();
  }
}

export async function cleanupPendingPaymentReviewQueueFixtures() {
  if (!pendingPaymentReviewQueueState.blocker) {
    await cleanupFixtures();
  }
}
