// RTE: PaymentIntent test helper for staff payment-link controls E2E.
// Boundary: local/dev fixture mutation only.
import { createPrismaClient } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';

export async function expireActivePaymentIntentWindow(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.paymentIntent.updateMany({
      where: { invoiceId, status: 'ACTIVE' },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });
  } finally {
    await prisma.$disconnect();
  }
}
