// RTE: Fixture cleanup for the customer payment happy-path E2E.
// Boundary: deletes only rows recorded by the local fixture state.
import { deleteCreatedPaymentFixtureRows } from '../payment-e2e-fixture-factory';
import { createPrismaClient } from '../self-contained-fixtures';
import { customerPaymentHappyPathState } from './state';
import type { CustomerPaymentHappyPathPrismaClientLike } from './types';

async function cleanupCustomerPaymentHappyPathRows() {
  const prisma = createPrismaClient<CustomerPaymentHappyPathPrismaClientLike>();

  try {
    await deleteCreatedPaymentFixtureRows(prisma, customerPaymentHappyPathState, {
      deleteAuditLogs: true,
      deleteNotificationEvents: true,
      paymentDeleteMode: 'invoiceIds',
    });
    customerPaymentHappyPathState.cleanup = 'completed';
  } catch {
    customerPaymentHappyPathState.cleanup = 'incomplete';
    await prisma.user
      .updateMany({ where: { id: { in: customerPaymentHappyPathState.createdUserIds } }, data: { isActive: false } })
      .catch(() => undefined);
  } finally {
    await prisma.$disconnect();
  }
}

export async function cleanupCustomerPaymentHappyPathFixtures() {
  if (!customerPaymentHappyPathState.blocker) {
    await cleanupCustomerPaymentHappyPathRows();
  }
}
