// RTE: Payment fixture helper for payment notification outbox E2E.
// Boundary: creates local/dev pending payment rows only.
import type { PrismaClientLike } from './prisma-types';
import type { InvoiceFixture } from './types';

export async function createPendingPaymentFixture(prisma: PrismaClientLike, invoice: InvoiceFixture, label: string) {
  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.invoiceId,
      method: 'PROMPTPAY',
      status: 'PENDING_VERIFICATION',
      amount: 1070,
      reference: `e2e-notification-outbox-${label}`,
      slipObjectKey: `payment-slips/e2e-notification-outbox-${label}.png`,
      submittedAt: new Date(),
      paidAt: new Date(),
    },
    select: { id: true },
  });

  return {
    ...invoice,
    paymentId: payment.id,
  };
}
