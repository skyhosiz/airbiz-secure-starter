// RTE: Pending invoice/payment evidence creation for queue E2E fixtures.
// Boundary: creates test-only pending evidence and payment-intent metadata.
import { createInvoiceWorkOrderFixture, futureDate } from '../payment-e2e-fixture-factory';
import { pendingPaymentReviewQueueState } from './state';
import type {
  CreatePendingInvoiceOptions,
  PendingPaymentReviewPrismaClientLike,
} from './types';

export async function createPendingInvoiceFixture(
  prisma: PendingPaymentReviewPrismaClientLike,
  branchId: string,
  suffix: string,
  label: string,
  options: CreatePendingInvoiceOptions = {},
) {
  const paymentAmount = options.paymentAmount ?? 1070;
  const duplicatePendingPaymentCount = options.duplicatePendingPaymentCount ?? 0;
  const paymentIntentStatus = options.paymentIntentStatus ?? 'ACTIVE';
  const paymentIntentExpiresAt = options.paymentIntentExpiresAt ?? futureDate(30 * 24 * 60 * 60 * 1000);
  const invoice = await createInvoiceWorkOrderFixture(prisma, pendingPaymentReviewQueueState, branchId, {
    customerFullName: `Pending Review Customer ${label}`,
    customerNotes: `private pending review notes ${suffix}`,
    serviceLocationLabel: `Pending Review Site ${label}`,
    serviceLocationAddressLine1: `Pending review address ${suffix}`,
    serviceType: `Aircon cleaning pending review ${label}`,
    scheduledStart: futureDate(24 * 60 * 60 * 1000),
    problemSummary: `internal problem summary ${suffix}`,
    technicianNotes: `private technician notes ${suffix}`,
    internalCost: 500,
    customerPrice: 1070,
    invoiceNumber: `INV-PENDING-REVIEW-${label}-${suffix}`.slice(0, 64),
    invoiceStatus: 'ISSUED',
    subtotal: 1000,
    taxAmount: 70,
    total: 1070,
    issuedAt: new Date(),
    dueAt: futureDate(7 * 24 * 60 * 60 * 1000),
  });
  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.invoiceId,
      method: 'PROMPTPAY',
      status: 'PENDING_VERIFICATION',
      amount: paymentAmount,
      reference: `e2e-pending-review-payment-${label}`,
      slipObjectKey: `payment-slips/e2e-pending-review-${label}.png`,
      submittedAt: new Date(),
      paidAt: new Date(),
    },
    select: { id: true },
  });
  pendingPaymentReviewQueueState.createdPaymentIds.push(payment.id);

  for (let index = 0; index < duplicatePendingPaymentCount; index += 1) {
    const duplicatePayment = await prisma.payment.create({
      data: {
        invoiceId: invoice.invoiceId,
        method: 'PROMPTPAY',
        status: 'PENDING_VERIFICATION',
        amount: paymentAmount,
        reference: `e2e-pending-review-payment-${label}-duplicate-${index + 1}`,
        submittedAt: new Date(),
        paidAt: new Date(),
      },
      select: { id: true },
    });
    pendingPaymentReviewQueueState.createdPaymentIds.push(duplicatePayment.id);
  }

  if (options.createPaymentIntent !== false) {
    const paymentIntent = await prisma.paymentIntent.create({
      data: {
        branchId,
        invoiceId: invoice.invoiceId,
        expectedAmount: 1070,
        currency: 'THB',
        status: paymentIntentStatus,
        reference: `PI-${suffix}-${label}`,
        expiresAt: paymentIntentExpiresAt,
      },
      select: { id: true },
    });
    pendingPaymentReviewQueueState.createdPaymentIntentIds.push(paymentIntent.id);
  }

  return { branchId, invoiceId: invoice.invoiceId, invoiceNumber: invoice.invoiceNumber, paymentId: payment.id };
}
