import { createPrismaClient } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';

export async function findLatestPayment(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.payment.findFirst({
      where: { invoiceId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, invoiceId: true, status: true, slipObjectKey: true },
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function expirePublicPaymentToken(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: { publicPaymentTokenExpiresAt: new Date(Date.now() - 60 * 1000) },
      select: { id: true },
    });
  } finally {
    await prisma.$disconnect();
  }
}
