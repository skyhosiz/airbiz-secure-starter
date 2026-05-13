// RTE: DB helpers for staff invoice UI payment review E2E assertions.
// Boundary: test-only payment lookup/seed helpers; no payment decision behavior.
import { createPrismaClient } from '../self-contained-fixtures';
import { invoicesUiState } from './state';
import type { InvoicesUiPrismaClientLike } from './types';

export async function findLatestInvoiceUiPayment(invoiceId: string) {
  const prisma = createPrismaClient<InvoicesUiPrismaClientLike>();

  try {
    return await prisma.payment.findFirst({
      where: { invoiceId },
      select: { id: true, slipObjectKey: true, status: true },
      orderBy: { createdAt: 'desc' },
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function createStoredInvoiceUiSlipPayment(invoiceId: string, objectKey: string) {
  const prisma = createPrismaClient<InvoicesUiPrismaClientLike>();

  try {
    const payment = await prisma.payment.create({
      data: {
        invoiceId,
        method: 'PROMPTPAY',
        status: 'PENDING_VERIFICATION',
        amount: 1070,
        reference: `branch-scope-${Date.now()}`,
        slipObjectKey: objectKey,
        submittedAt: new Date(),
        paidAt: new Date(),
      },
      select: { id: true },
    });
    invoicesUiState.createdPaymentIds.push(payment.id);
    return payment;
  } finally {
    await prisma.$disconnect();
  }
}
