// RTE: Handles payment review write operations inside caller-owned transactions.
// Boundary: Does not authorize branches, write slip files, expose public APIs, or call external payment providers.
import { BadRequestException, Injectable } from '@nestjs/common';
import { InvoiceStatus, NotificationEventType, PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import { NotificationEventsService } from '../notifications/notification-events.service';

type PendingPaymentInput = {
  branchId: string;
  invoiceId: string;
  invoiceStatus: InvoiceStatus;
  method: PaymentMethod;
  amount: number;
  reference?: string;
  slipObjectKey: string;
  paidAt?: Date;
  createdByUserId?: string | null;
};

type ReviewPaymentInput = {
  branchId: string;
  invoiceId: string;
  invoiceStatus: InvoiceStatus;
  paymentId: string;
  createdByUserId?: string | null;
};

type VerifyPaymentInput = ReviewPaymentInput & {
  paidAt: Date | null;
  verifiedAt: Date;
  verifiedById: string;
};

type RejectPaymentInput = ReviewPaymentInput & {
  rejectionReason: string;
};

@Injectable()
export class PaymentReviewService {
  constructor(private readonly notificationEvents: NotificationEventsService) {}

  async createPublicPendingVerificationPayment(transaction: Prisma.TransactionClient, input: PendingPaymentInput) {
    const payment = await transaction.payment.create({
      data: {
        invoiceId: input.invoiceId,
        method: input.method,
        status: PaymentStatus.PENDING_VERIFICATION,
        amount: input.amount,
        reference: input.reference?.trim() || null,
        slipObjectKey: input.slipObjectKey,
        submittedAt: new Date(),
        paidAt: input.paidAt ?? new Date(),
      },
      select: {
        id: true,
        invoiceId: true,
        status: true,
        method: true,
        amount: true,
        reference: true,
        submittedAt: true,
        paidAt: true,
      },
    });

    await this.createPaymentSlipSubmittedEvent(transaction, {
      branchId: input.branchId,
      invoiceId: input.invoiceId,
      invoiceStatus: input.invoiceStatus,
      payment,
      createdByUserId: input.createdByUserId,
    });

    return payment;
  }

  async createManualPendingVerificationPayment(transaction: Prisma.TransactionClient, input: PendingPaymentInput) {
    const payment = await transaction.payment.create({
      data: {
        invoiceId: input.invoiceId,
        method: input.method,
        status: PaymentStatus.PENDING_VERIFICATION,
        amount: input.amount,
        reference: input.reference?.trim() || null,
        slipObjectKey: input.slipObjectKey,
        submittedAt: new Date(),
        paidAt: input.paidAt ?? new Date(),
      },
    });

    await this.createPaymentSlipSubmittedEvent(transaction, {
      branchId: input.branchId,
      invoiceId: input.invoiceId,
      invoiceStatus: input.invoiceStatus,
      payment,
      createdByUserId: input.createdByUserId,
    });

    return payment;
  }

  async createUploadedPendingVerificationPayment(transaction: Prisma.TransactionClient, input: PendingPaymentInput) {
    const payment = await transaction.payment.create({
      data: {
        invoiceId: input.invoiceId,
        method: input.method,
        status: PaymentStatus.PENDING_VERIFICATION,
        amount: input.amount,
        reference: input.reference?.trim() || null,
        slipObjectKey: input.slipObjectKey,
        submittedAt: new Date(),
        paidAt: input.paidAt ?? new Date(),
      },
      select: {
        id: true,
        invoiceId: true,
        method: true,
        status: true,
        amount: true,
        reference: true,
        submittedAt: true,
        paidAt: true,
        verifiedAt: true,
        verifiedById: true,
        rejectionReason: true,
        createdAt: true,
      },
    });

    await this.createPaymentSlipSubmittedEvent(transaction, {
      branchId: input.branchId,
      invoiceId: input.invoiceId,
      invoiceStatus: input.invoiceStatus,
      payment,
      createdByUserId: input.createdByUserId,
    });

    return payment;
  }

  async verifyPendingPayment(transaction: Prisma.TransactionClient, input: VerifyPaymentInput) {
    const transition = await transaction.payment.updateMany({
      where: this.pendingReviewWhere(input),
      data: {
        status: PaymentStatus.VERIFIED,
        verifiedAt: input.verifiedAt,
        verifiedById: input.verifiedById,
        rejectionReason: null,
      },
    });

    if (transition.count !== 1) {
      throw new BadRequestException('payment must be pending verification');
    }

    const verifiedPayment = await this.findReviewedPayment(transaction, input);
    await transaction.invoice.update({
      where: { id: input.invoiceId },
      data: {
        status: InvoiceStatus.PAID,
        paidAt: input.paidAt ?? input.verifiedAt,
      },
    });

    await this.createPaymentReviewedEvent(transaction, {
      branchId: input.branchId,
      invoiceId: input.invoiceId,
      invoiceStatus: input.invoiceStatus,
      payment: verifiedPayment,
      type: NotificationEventType.PAYMENT_VERIFIED,
      createdByUserId: input.createdByUserId,
    });

    return verifiedPayment;
  }

  async rejectPendingPayment(transaction: Prisma.TransactionClient, input: RejectPaymentInput) {
    const transition = await transaction.payment.updateMany({
      where: this.pendingReviewWhere(input),
      data: {
        status: PaymentStatus.REJECTED,
        rejectionReason: input.rejectionReason,
      },
    });

    if (transition.count !== 1) {
      throw new BadRequestException('payment must be pending verification');
    }

    const rejectedPayment = await this.findReviewedPayment(transaction, input);
    await this.createPaymentReviewedEvent(transaction, {
      branchId: input.branchId,
      invoiceId: input.invoiceId,
      invoiceStatus: input.invoiceStatus,
      payment: rejectedPayment,
      type: NotificationEventType.PAYMENT_REJECTED,
      createdByUserId: input.createdByUserId,
    });

    return rejectedPayment;
  }

  private pendingReviewWhere(input: ReviewPaymentInput) {
    return {
      id: input.paymentId,
      invoiceId: input.invoiceId,
      status: PaymentStatus.PENDING_VERIFICATION,
      invoice: { job: { branchId: input.branchId } },
    };
  }

  private async findReviewedPayment(transaction: Prisma.TransactionClient, input: ReviewPaymentInput) {
    const payment = await transaction.payment.findFirst({
      where: {
        id: input.paymentId,
        invoiceId: input.invoiceId,
        invoice: { job: { branchId: input.branchId } },
      },
    });

    if (!payment) {
      throw new BadRequestException('payment must be pending verification');
    }

    return payment;
  }

  private createPaymentSlipSubmittedEvent(
    transaction: Prisma.TransactionClient,
    input: {
      branchId: string;
      invoiceId: string;
      invoiceStatus: InvoiceStatus;
      payment: {
        id: string;
        invoiceId: string;
        status: PaymentStatus;
        method: PaymentMethod;
        amount: unknown;
        submittedAt: Date | null;
        paidAt: Date;
      };
      createdByUserId?: string | null;
    },
  ) {
    return this.notificationEvents.createPaymentEvent(transaction, {
      branchId: input.branchId,
      type: NotificationEventType.PAYMENT_SLIP_SUBMITTED,
      entityType: 'PAYMENT',
      entityId: input.payment.id,
      dedupeKey: `payment:${input.payment.id}:submitted`,
      createdByUserId: input.createdByUserId,
      payload: {
        eventVersion: 1,
        invoiceId: input.invoiceId,
        invoiceStatus: input.invoiceStatus,
        paymentId: input.payment.id,
        paymentStatus: input.payment.status,
        amount: String(input.payment.amount),
        method: input.payment.method,
        submittedAt: input.payment.submittedAt?.toISOString() ?? null,
        paidAt: input.payment.paidAt.toISOString(),
      },
    });
  }

  private createPaymentReviewedEvent(
    transaction: Prisma.TransactionClient,
    input: {
      branchId: string;
      invoiceId: string;
      invoiceStatus: InvoiceStatus;
      payment: {
        id: string;
        invoiceId: string;
        status: PaymentStatus;
        method: PaymentMethod;
        amount: unknown;
        submittedAt: Date | null;
        paidAt: Date;
        verifiedAt?: Date | null;
      };
      type: NotificationEventType;
      createdByUserId?: string | null;
    },
  ) {
    const finalStatus = input.type === NotificationEventType.PAYMENT_VERIFIED ? 'verified' : 'rejected';

    return this.notificationEvents.createPaymentEvent(transaction, {
      branchId: input.branchId,
      type: input.type,
      entityType: 'PAYMENT',
      entityId: input.payment.id,
      dedupeKey: `payment:${input.payment.id}:${finalStatus}`,
      createdByUserId: input.createdByUserId,
      payload: {
        eventVersion: 1,
        invoiceId: input.invoiceId,
        invoiceStatus: input.invoiceStatus,
        paymentId: input.payment.id,
        paymentStatus: input.payment.status,
        amount: String(input.payment.amount),
        method: input.payment.method,
        submittedAt: input.payment.submittedAt?.toISOString() ?? null,
        paidAt: input.payment.paidAt.toISOString(),
        verifiedAt: input.payment.verifiedAt?.toISOString() ?? null,
      },
    });
  }
}
