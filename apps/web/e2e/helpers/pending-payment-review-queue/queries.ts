// RTE: DB state queries for pending payment review queue E2E assertions.
// Boundary: read-only assertion support; does not mutate payment state.
import { createPrismaClient } from '../self-contained-fixtures';
import type {
  InvoiceStatus,
  PaymentStatus,
  PendingPaymentReviewPrismaClientLike,
} from './types';

export async function getInvoiceAndPaymentState(invoiceId: string, paymentId: string) {
  const prisma = createPrismaClient<PendingPaymentReviewPrismaClientLike>();

  try {
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId }, select: { status: true } });
    const payment = await prisma.payment.findUnique({ where: { id: paymentId }, select: { status: true } });
    return { invoice, payment } as {
      invoice: { status: InvoiceStatus } | null;
      payment: { status: PaymentStatus } | null;
    };
  } finally {
    await prisma.$disconnect();
  }
}
