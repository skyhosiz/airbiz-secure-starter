// RTE: Direct local/dev Prisma queries for payment notification outbox E2E assertions.
// Boundary: test verification only; no product behavior.
import { createPrismaClient } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';
import type { NotificationEventStatus, NotificationEventType } from './types';

export async function findEvents(
  where: Partial<{ branchId: string; type: NotificationEventType; entityType: string; entityId: string; status: NotificationEventStatus }>,
) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.notificationEvent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        branchId: true,
        type: true,
        entityType: true,
        entityId: true,
        status: true,
        dedupeKey: true,
        payloadJson: true,
        createdByUserId: true,
      },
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
          select: { id: true, status: true, invoiceId: true },
        },
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}
