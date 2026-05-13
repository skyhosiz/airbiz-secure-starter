// RTE: Prisma read helpers for customer payment page E2E assertions.
// Boundary: test-only query helper.
import { createPrismaClient } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';

export async function findLatestPayment(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.payment.findFirst({
      where: { invoiceId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, invoiceId: true, status: true },
    });
  } finally {
    await prisma.$disconnect();
  }
}
