// RTE: Direct local/dev Prisma queries for PaymentIntent foundation E2E assertions.
// Boundary: test verification only; no product behavior.
import { createPrismaClient } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';

export async function getPaymentIntents(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.paymentIntent.findMany({
      where: { invoiceId },
      orderBy: { createdAt: 'desc' },
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function getInvoiceState(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.invoice.findUnique({
      where: { id: invoiceId },
      select: {
        status: true,
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { id: true, status: true },
        },
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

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

export async function expirePublicPaymentToken(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: { publicPaymentTokenExpiresAt: new Date(Date.now() - 60_000) },
      select: { id: true },
    });
  } finally {
    await prisma.$disconnect();
  }
}
