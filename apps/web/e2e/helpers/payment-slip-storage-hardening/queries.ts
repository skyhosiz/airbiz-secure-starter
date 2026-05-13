// RTE: Read helpers for payment slip storage hardening E2E.
// Boundary: local/dev test queries only.
import { createPrismaClient } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';

export async function getInvoicePaymentState(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.invoice.findFirst({
      where: { id: invoiceId },
      select: {
        status: true,
        payments: {
          select: { id: true, status: true, invoiceId: true, slipObjectKey: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function getPaymentCount(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.payment.count({ where: { invoiceId } });
  } finally {
    await prisma.$disconnect();
  }
}
