// RTE: Builds staff/public payment-link lifecycle data without owning branch authorization.
// Boundary: token/update payload and safe response mapping only; PaymentIntent and event writes stay in InvoicesService.
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentIntentStatus } from '@prisma/client';
import { generatePublicPaymentToken, hashPublicPaymentToken } from './public-payment-token';

const PUBLIC_PAYMENT_LINK_TTL_DAYS = 30;

type PaymentLinkIntentMetadata = {
  status: PaymentIntentStatus;
  reference: string;
  expectedAmount: unknown;
  currency: string;
  expiresAt: Date;
};

type PaymentLinkInvoiceMetadata = {
  publicPaymentTokenHash: string | null;
  publicPaymentTokenCreatedAt: Date | null;
  publicPaymentTokenExpiresAt: Date | null;
  publicPaymentTokenRevokedAt: Date | null;
  paymentIntents: PaymentLinkIntentMetadata[];
};

@Injectable()
export class PaymentLinkLifecycleService {
  constructor(private readonly config: ConfigService) {}

  createGeneratedPaymentLink() {
    const token = generatePublicPaymentToken();
    const expiresAt = this.getPublicPaymentTokenExpiry();
    const publicPath = `/pay/${token}`;
    const appUrl = this.config.get<string>('APP_URL')?.trim().replace(/\/$/, '') || null;

    return {
      token,
      expiresAt,
      tokenUpdateData: {
        publicPaymentTokenHash: hashPublicPaymentToken(token),
        publicPaymentTokenCreatedAt: new Date(),
        publicPaymentTokenExpiresAt: expiresAt,
        publicPaymentTokenRevokedAt: null,
      },
      response: {
        token,
        publicPath,
        publicUrl: appUrl ? `${appUrl}${publicPath}` : null,
        expiresAt,
      },
    };
  }

  buildPaymentLinkMetadata(invoice: PaymentLinkInvoiceMetadata, now = new Date()) {
    const hasToken = Boolean(invoice.publicPaymentTokenHash);
    const isExpired = Boolean(invoice.publicPaymentTokenExpiresAt && invoice.publicPaymentTokenExpiresAt <= now);
    const isRevoked = Boolean(invoice.publicPaymentTokenRevokedAt);
    const activeIntent = invoice.paymentIntents.find((paymentIntent) => paymentIntent.status === PaymentIntentStatus.ACTIVE);
    const expiredIntent = invoice.paymentIntents.find((intent) => intent.status === PaymentIntentStatus.EXPIRED);
    const cancelledIntent = invoice.paymentIntents.find((intent) => intent.status === PaymentIntentStatus.CANCELLED);
    const paymentIntent = activeIntent ?? expiredIntent ?? cancelledIntent ?? null;

    return {
      enabled: hasToken && !isExpired && !isRevoked,
      status: !hasToken ? 'NOT_CREATED' : isRevoked ? 'REVOKED' : isExpired ? 'EXPIRED' : 'ACTIVE',
      createdAt: invoice.publicPaymentTokenCreatedAt,
      expiresAt: invoice.publicPaymentTokenExpiresAt,
      revokedAt: invoice.publicPaymentTokenRevokedAt,
      paymentIntent: paymentIntent
        ? {
            status: paymentIntent.status,
            reference: paymentIntent.reference,
            expectedAmount: paymentIntent.expectedAmount,
            currency: paymentIntent.currency,
            expiresAt: paymentIntent.expiresAt,
          }
        : null,
    };
  }

  buildRevokedPaymentLinkMetadata(revokedAt: Date) {
    return {
      enabled: false,
      status: 'REVOKED',
      revokedAt,
    };
  }

  private getPublicPaymentTokenExpiry(now = new Date()) {
    return new Date(now.getTime() + PUBLIC_PAYMENT_LINK_TTL_DAYS * 24 * 60 * 60 * 1000);
  }
}
