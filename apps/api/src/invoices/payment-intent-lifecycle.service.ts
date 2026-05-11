// RTE: Owns PaymentIntent lifecycle writes and safe customer metadata shaping.
// Boundary: PaymentIntent records only; branch authorization, transactions, payment state, and notifications stay in InvoicesService.
import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { PaymentIntentStatus, Prisma } from '@prisma/client';

type CustomerSafePaymentIntent = {
  reference: string;
  expectedAmount: Prisma.Decimal;
  currency: string;
  expiresAt: Date;
};

@Injectable()
export class PaymentIntentLifecycleService {
  async createOrRefreshActivePaymentIntent(
    transaction: Prisma.TransactionClient,
    input: {
      branchId: string;
      invoiceId: string;
      expectedAmount: Prisma.Decimal;
      expiresAt: Date;
      createdByUserId?: string;
    },
  ) {
    const activeIntent = await transaction.paymentIntent.findFirst({
      where: {
        branchId: input.branchId,
        invoiceId: input.invoiceId,
        status: PaymentIntentStatus.ACTIVE,
      },
      select: { id: true },
      orderBy: { createdAt: 'desc' },
    });

    if (activeIntent) {
      return transaction.paymentIntent.update({
        where: { id: activeIntent.id },
        data: {
          expectedAmount: input.expectedAmount,
          currency: 'THB',
          expiresAt: input.expiresAt,
          destinationAccountLabel: null,
        },
        select: { id: true },
      });
    }

    return transaction.paymentIntent.create({
      data: {
        branchId: input.branchId,
        invoiceId: input.invoiceId,
        expectedAmount: input.expectedAmount,
        currency: 'THB',
        status: PaymentIntentStatus.ACTIVE,
        reference: this.generatePaymentIntentReference(),
        destinationAccountLabel: null,
        expiresAt: input.expiresAt,
        createdByUserId: input.createdByUserId ?? null,
      },
      select: { id: true },
    });
  }

  expireStalePaymentIntents(
    transaction: Prisma.TransactionClient,
    input: { branchId: string; invoiceId: string; now?: Date },
  ) {
    return transaction.paymentIntent.updateMany({
      where: {
        branchId: input.branchId,
        invoiceId: input.invoiceId,
        status: PaymentIntentStatus.ACTIVE,
        expiresAt: { lte: input.now ?? new Date() },
      },
      data: { status: PaymentIntentStatus.EXPIRED },
    });
  }

  cancelActiveNonExpiredIntentOnRevoke(
    transaction: Prisma.TransactionClient,
    input: { branchId: string; invoiceId: string; revokedAt: Date; cancelledByUserId?: string | null },
  ) {
    return transaction.paymentIntent.updateMany({
      where: {
        branchId: input.branchId,
        invoiceId: input.invoiceId,
        status: PaymentIntentStatus.ACTIVE,
        expiresAt: { gt: input.revokedAt },
      },
      data: {
        status: PaymentIntentStatus.CANCELLED,
        cancelledAt: input.revokedAt,
        cancelledByUserId: input.cancelledByUserId ?? null,
      },
    });
  }

  buildCustomerSafeActivePaymentIntent(paymentIntents: CustomerSafePaymentIntent[]) {
    const activeIntent = paymentIntents.find((paymentIntent) => paymentIntent.expiresAt > new Date());

    if (!activeIntent) {
      return null;
    }

    return {
      reference: activeIntent.reference,
      expectedAmount: activeIntent.expectedAmount,
      currency: activeIntent.currency,
      expiresAt: activeIntent.expiresAt,
    };
  }

  private generatePaymentIntentReference() {
    return `PI-${randomUUID()}`;
  }
}
