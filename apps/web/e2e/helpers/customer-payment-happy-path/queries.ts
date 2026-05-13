// RTE: DB queries for the customer payment happy-path E2E assertions.
// Boundary: read/record test state only; does not mutate payment decisions.
import { createPrismaClient } from '../self-contained-fixtures';
import { customerPaymentHappyPathState } from './state';
import type {
  CustomerPaymentHappyPathPrismaClientLike,
  CustomerPaymentHappyPathState,
} from './types';

export async function findCustomerPaymentHappyPathState(invoiceId: string): Promise<CustomerPaymentHappyPathState | null> {
  const prisma = createPrismaClient<CustomerPaymentHappyPathPrismaClientLike>();

  try {
    return await prisma.invoice.findUnique({
      where: { id: invoiceId },
      select: {
        id: true,
        status: true,
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { id: true, status: true, invoiceId: true },
        },
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

export function recordCustomerPaymentHappyPathPaymentId(paymentId: string) {
  customerPaymentHappyPathState.createdPaymentIds.push(paymentId);
}
