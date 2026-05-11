// RTE: Handles branch-scoped invoice and manual payment verification writes.
// Boundary: Staff/manual payment only; does not call banks, render QR codes, run OCR, or issue tax receipts.
import { randomBytes } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InvoiceStatus, NotificationEventType, PaymentIntentStatus, PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationEventsService } from '../notifications/notification-events.service';
import { UploadInvoiceSlipFile } from './invoice-slip.rules';
import { PaymentIntentLifecycleService } from './payment-intent-lifecycle.service';
import { PaymentLinkLifecycleService } from './payment-link-lifecycle.service';
import { PaymentReviewService } from './payment-review.service';
import { PaymentSlipStorageService } from './payment-slip-storage.service';
import { hashPublicPaymentToken, isPublicPaymentTokenHashMatch } from './public-payment-token';

type CreateInvoiceInput = {
  jobId: string;
  subtotal: number;
  taxAmount?: number;
  dueAt?: string;
};

type SubmitPaymentSlipInput = {
  amount: number;
  method?: PaymentMethod;
  slipObjectKey: string;
  reference?: string;
  paidAt?: string;
};

type UploadPaymentSlipInput = Omit<SubmitPaymentSlipInput, 'slipObjectKey'> & {
  slip?: UploadInvoiceSlipFile;
};

type RejectPaymentInput = {
  rejectionReason: string;
};

const PAYMENT_SLIP_METHODS = new Set<PaymentMethod>([PaymentMethod.PROMPTPAY, PaymentMethod.TRANSFER]);

const INVOICE_INCLUDE = {
  job: {
    select: {
      id: true,
      branchId: true,
      serviceType: true,
      customer: { select: { id: true, fullName: true } },
      serviceLocation: { select: { id: true, label: true } },
    },
  },
  payments: {
    orderBy: { createdAt: 'desc' },
  },
  paymentIntents: {
    where: { status: { in: [PaymentIntentStatus.ACTIVE, PaymentIntentStatus.EXPIRED, PaymentIntentStatus.CANCELLED] } },
    select: {
      reference: true,
      expectedAmount: true,
      currency: true,
      status: true,
      expiresAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 1,
  },
} satisfies Prisma.InvoiceInclude;

const PUBLIC_INVOICE_INCLUDE = {
  job: {
    select: {
      branchId: true,
      serviceType: true,
      branch: { select: { name: true } },
      customer: { select: { fullName: true } },
      serviceLocation: { select: { label: true } },
    },
  },
  payments: {
    select: { status: true },
    orderBy: { createdAt: 'desc' },
  },
  paymentIntents: {
    where: { status: PaymentIntentStatus.ACTIVE },
    select: {
      reference: true,
      expectedAmount: true,
      currency: true,
      expiresAt: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 1,
  },
} satisfies Prisma.InvoiceInclude;

type PublicInvoiceRecord = Prisma.InvoiceGetPayload<{ include: typeof PUBLIC_INVOICE_INCLUDE }>;

function requirePositiveMoney(value: number, fieldName: string) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new BadRequestException(`${fieldName} must be greater than 0`);
  }
}

function requireNonNegativeMoney(value: number, fieldName: string) {
  if (!Number.isFinite(value) || value < 0) {
    throw new BadRequestException(`${fieldName} must be 0 or greater`);
  }
}

function parseOptionalDate(value: string | undefined, fieldName: string) {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new BadRequestException(`${fieldName} must be a valid date`);
  }

  return parsed;
}

function getInvoiceDateSegment(now = new Date()) {
  return now.toISOString().slice(0, 10).replace(/-/g, '');
}

function generateInvoiceNumber() {
  return `INV-${getInvoiceDateSegment()}-${randomBytes(4).toString('hex').toUpperCase()}`;
}

function normalizeSlipObjectKey(value: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    throw new BadRequestException('slipObjectKey is required');
  }

  if (trimmedValue.length > 512 || trimmedValue.startsWith('data:')) {
    throw new BadRequestException('slipObjectKey must reference stored slip metadata only');
  }

  return trimmedValue;
}

@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationEvents: NotificationEventsService,
    private readonly paymentIntentLifecycle: PaymentIntentLifecycleService,
    private readonly paymentLinkLifecycle: PaymentLinkLifecycleService,
    private readonly paymentReview: PaymentReviewService,
    private readonly paymentSlipStorage: PaymentSlipStorageService,
  ) {}

  async createInvoice(branchId: string, input: CreateInvoiceInput) {
    requirePositiveMoney(input.subtotal, 'subtotal');
    requireNonNegativeMoney(input.taxAmount ?? 0, 'taxAmount');

    const job = await this.prisma.job.findFirst({
      where: { id: input.jobId, branchId },
      select: { id: true, invoice: { select: { id: true } } },
    });

    if (!job) {
      throw new NotFoundException('job id does not exist');
    }

    if (job.invoice) {
      throw new ConflictException('invoice already exists for job');
    }

    const taxAmount = input.taxAmount ?? 0;
    const issuedAt = new Date();

    return this.prisma.invoice.create({
      data: {
        jobId: job.id,
        invoiceNumber: generateInvoiceNumber(),
        status: InvoiceStatus.ISSUED,
        subtotal: input.subtotal,
        taxAmount,
        total: input.subtotal + taxAmount,
        issuedAt,
        dueAt: parseOptionalDate(input.dueAt, 'dueAt'),
      },
      include: INVOICE_INCLUDE,
    });
  }

  listInvoices(branchId: string) {
    return this.prisma.invoice.findMany({
      where: { job: { branchId } },
      orderBy: { createdAt: 'desc' },
      include: INVOICE_INCLUDE,
    });
  }

  async getInvoice(branchId: string, invoiceId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id: invoiceId, job: { branchId } },
      include: INVOICE_INCLUDE,
    });

    if (!invoice) {
      throw new NotFoundException('invoice id does not exist');
    }

    return invoice;
  }

  async generatePublicPaymentLink(branchId: string, invoiceId: string, createdByUserId?: string) {
    const generatedPaymentLink = this.paymentLinkLifecycle.createGeneratedPaymentLink();
    const { expiresAt } = generatedPaymentLink;

    await this.prisma.$transaction(async (transaction) => {
      const invoice = await this.findBranchScopedInvoice(branchId, invoiceId, transaction);
      await this.paymentIntentLifecycle.expireStalePaymentIntents(transaction, { branchId, invoiceId: invoice.id });

      await transaction.invoice.update({
        where: { id: invoiceId },
        data: generatedPaymentLink.tokenUpdateData,
        select: { id: true },
      });

      await this.paymentIntentLifecycle.createOrRefreshActivePaymentIntent(transaction, {
        branchId,
        invoiceId: invoice.id,
        expectedAmount: invoice.total,
        expiresAt,
        createdByUserId,
      });

      await this.createPaymentLinkEvent(transaction, {
        branchId,
        invoiceId: invoice.id,
        invoiceStatus: invoice.status,
        type: NotificationEventType.PAYMENT_LINK_CREATED,
        linkStatus: 'ACTIVE',
        expiresAt,
        createdByUserId,
      });
    });

    return generatedPaymentLink.response;
  }

  async getPublicPaymentLinkMetadata(branchId: string, invoiceId: string) {
    const now = new Date();
    const invoice = await this.prisma.$transaction(async (transaction) => {
      const scopedInvoice = await this.findBranchScopedInvoice(branchId, invoiceId, transaction);
      await this.paymentIntentLifecycle.expireStalePaymentIntents(transaction, { branchId, invoiceId: scopedInvoice.id, now });
      return this.findBranchScopedInvoice(branchId, invoiceId, transaction);
    });

    return this.paymentLinkLifecycle.buildPaymentLinkMetadata(invoice, now);
  }

  async revokePublicPaymentLink(branchId: string, invoiceId: string, cancelledByUserId?: string) {
    const revokedAt = new Date();

    await this.prisma.$transaction(async (transaction) => {
      const invoice = await this.findBranchScopedInvoice(branchId, invoiceId, transaction);
      await this.paymentIntentLifecycle.expireStalePaymentIntents(transaction, { branchId, invoiceId: invoice.id, now: revokedAt });

      await transaction.invoice.update({
        where: { id: invoiceId },
        data: { publicPaymentTokenRevokedAt: revokedAt },
        select: { id: true },
      });

      await this.paymentIntentLifecycle.cancelActiveNonExpiredIntentOnRevoke(transaction, {
        branchId,
        invoiceId,
        revokedAt,
        cancelledByUserId,
      });

      await this.createPaymentLinkEvent(transaction, {
        branchId,
        invoiceId: invoice.id,
        invoiceStatus: invoice.status,
        type: NotificationEventType.PAYMENT_LINK_REVOKED,
        linkStatus: 'REVOKED',
        revokedAt,
        createdByUserId: cancelledByUserId,
      });
    });

    return this.paymentLinkLifecycle.buildRevokedPaymentLinkMetadata(revokedAt);
  }

  async getPublicInvoiceByToken(token: string) {
    const invoice = await this.findPublicPaymentInvoiceByToken(token);

    return {
      invoiceNumber: invoice.invoiceNumber,
      total: invoice.total,
      dueAt: invoice.dueAt,
      paymentStatus: this.getCustomerSafePaymentStatus(invoice),
      paymentInstructions: {
        invoiceNumber: invoice.invoiceNumber,
        total: invoice.total,
        dueAt: invoice.dueAt,
      },
      customer: {
        fullName: invoice.job.customer.fullName,
      },
      service: {
        type: invoice.job.serviceType,
        locationLabel: invoice.job.serviceLocation.label,
      },
      business: {
        name: invoice.job.branch.name,
      },
      paymentIntent: this.paymentIntentLifecycle.buildCustomerSafeActivePaymentIntent(invoice.paymentIntents),
    };
  }

  async uploadPublicPaymentSlipByToken(token: string, input: UploadPaymentSlipInput) {
    requirePositiveMoney(input.amount, 'amount');
    const invoice = await this.findPublicPaymentInvoiceByToken(token);

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException('invoice is already paid');
    }

    const method = input.method ?? PaymentMethod.PROMPTPAY;

    if (!PAYMENT_SLIP_METHODS.has(method)) {
      throw new BadRequestException('payment slip method must be PROMPTPAY or TRANSFER');
    }

    const { objectKey, targetPath } = await this.paymentSlipStorage.writeSlipFile(invoice.id, input.slip);

    try {
      const payment = await this.prisma.$transaction(async (transaction) => {
        return this.paymentReview.createPublicPendingVerificationPayment(transaction, {
          branchId: invoice.job.branchId,
          invoiceId: invoice.id,
          invoiceStatus: invoice.status,
          method,
          amount: input.amount,
          reference: input.reference,
          slipObjectKey: objectKey,
          paidAt: parseOptionalDate(input.paidAt, 'paidAt'),
        });
      });

      return {
        paymentStatus: payment.status,
        method: payment.method,
        amount: payment.amount,
        reference: payment.reference,
        submittedAt: payment.submittedAt,
        paidAt: payment.paidAt,
      };
    } catch (caught) {
      await this.paymentSlipStorage.removeWrittenSlipFile(targetPath);
      throw caught;
    }
  }

  async submitPaymentSlip(branchId: string, invoiceId: string, input: SubmitPaymentSlipInput, createdByUserId?: string) {
    requirePositiveMoney(input.amount, 'amount');

    const invoice = await this.findBranchScopedPayableInvoice(branchId, invoiceId);
    const method = input.method ?? PaymentMethod.PROMPTPAY;

    if (!PAYMENT_SLIP_METHODS.has(method)) {
      throw new BadRequestException('payment slip method must be PROMPTPAY or TRANSFER');
    }

    return this.prisma.$transaction(async (transaction) => {
      return this.paymentReview.createManualPendingVerificationPayment(transaction, {
        branchId,
        invoiceId,
        invoiceStatus: invoice.status,
        method,
        amount: input.amount,
        reference: input.reference,
        slipObjectKey: normalizeSlipObjectKey(input.slipObjectKey),
        paidAt: parseOptionalDate(input.paidAt, 'paidAt'),
        createdByUserId,
      });
    });
  }

  async uploadPaymentSlip(branchId: string, invoiceId: string, input: UploadPaymentSlipInput, createdByUserId?: string) {
    requirePositiveMoney(input.amount, 'amount');
    const invoice = await this.findBranchScopedPayableInvoice(branchId, invoiceId);

    const method = input.method ?? PaymentMethod.PROMPTPAY;

    if (!PAYMENT_SLIP_METHODS.has(method)) {
      throw new BadRequestException('payment slip method must be PROMPTPAY or TRANSFER');
    }

    const { objectKey, targetPath } = await this.paymentSlipStorage.writeSlipFile(invoiceId, input.slip);

    try {
      return await this.prisma.$transaction(async (transaction) => {
        return this.paymentReview.createUploadedPendingVerificationPayment(transaction, {
          branchId,
          invoiceId,
          invoiceStatus: invoice.status,
          method,
          amount: input.amount,
          reference: input.reference,
          slipObjectKey: objectKey,
          paidAt: parseOptionalDate(input.paidAt, 'paidAt'),
          createdByUserId,
        });
      });
    } catch (caught) {
      await this.paymentSlipStorage.removeWrittenSlipFile(targetPath);
      throw caught;
    }
  }

  async getPaymentSlipFile(branchId: string, invoiceId: string, paymentId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        invoiceId,
        invoice: { job: { branchId } },
      },
      select: {
        slipObjectKey: true,
      },
    });

    if (!payment) {
      throw new NotFoundException('payment id does not exist');
    }

    if (!payment.slipObjectKey) {
      throw new NotFoundException('payment slip file does not exist');
    }

    return this.paymentSlipStorage.getStoredSlipFile(payment.slipObjectKey);
  }

  async verifyPayment(branchId: string, invoiceId: string, paymentId: string, verifiedById: string) {
    const payment = await this.findBranchScopedPayment(branchId, invoiceId, paymentId);

    if (payment.status !== PaymentStatus.PENDING_VERIFICATION) {
      throw new BadRequestException('payment must be pending verification');
    }

    const verifiedAt = new Date();

    return this.prisma.$transaction(async (transaction) => {
      return this.paymentReview.verifyPendingPayment(transaction, {
        branchId,
        invoiceId,
        invoiceStatus: InvoiceStatus.PAID,
        paymentId: payment.id,
        paidAt: payment.paidAt,
        verifiedAt,
        verifiedById,
        createdByUserId: verifiedById,
      });
    });
  }

  async rejectPayment(branchId: string, invoiceId: string, paymentId: string, input: RejectPaymentInput, rejectedByUserId?: string) {
    const payment = await this.findBranchScopedPayment(branchId, invoiceId, paymentId);
    const rejectionReason = input.rejectionReason.trim();

    if (!rejectionReason) {
      throw new BadRequestException('rejectionReason is required');
    }

    if (payment.status !== PaymentStatus.PENDING_VERIFICATION) {
      throw new BadRequestException('payment must be pending verification');
    }

    return this.prisma.$transaction(async (transaction) => {
      return this.paymentReview.rejectPendingPayment(transaction, {
        branchId,
        invoiceId,
        invoiceStatus: payment.invoice.status,
        paymentId: payment.id,
        rejectionReason,
        createdByUserId: rejectedByUserId,
      });
    });
  }

  private async findBranchScopedPayableInvoice(branchId: string, invoiceId: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: { id: invoiceId, job: { branchId } },
      select: { id: true, status: true },
    });

    if (!invoice) {
      throw new NotFoundException('invoice id does not exist');
    }

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException('invoice is already paid');
    }

    return invoice;
  }

  private async findBranchScopedInvoice(
    branchId: string,
    invoiceId: string,
    transaction: Prisma.TransactionClient = this.prisma,
  ) {
    const invoice = await transaction.invoice.findFirst({
      where: { id: invoiceId, job: { branchId } },
      select: {
        id: true,
        status: true,
        total: true,
        publicPaymentTokenHash: true,
        publicPaymentTokenCreatedAt: true,
        publicPaymentTokenExpiresAt: true,
        publicPaymentTokenRevokedAt: true,
        paymentIntents: {
          where: { status: { in: [PaymentIntentStatus.ACTIVE, PaymentIntentStatus.EXPIRED, PaymentIntentStatus.CANCELLED] } },
          select: {
            reference: true,
            expectedAmount: true,
            currency: true,
            status: true,
            expiresAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!invoice) {
      throw new NotFoundException('invoice id does not exist');
    }

    return invoice;
  }

  private async findPublicPaymentInvoiceByToken(token: string) {
    const normalizedToken = token.trim();

    if (!normalizedToken) {
      throw new NotFoundException('invoice payment link does not exist');
    }

    const tokenHash = hashPublicPaymentToken(normalizedToken);
    const invoice = await this.prisma.invoice.findUnique({
      where: { publicPaymentTokenHash: tokenHash },
      include: PUBLIC_INVOICE_INCLUDE,
    });

    if (
      !invoice?.publicPaymentTokenHash ||
      !isPublicPaymentTokenHashMatch(normalizedToken, invoice.publicPaymentTokenHash) ||
      invoice.publicPaymentTokenRevokedAt ||
      !invoice.publicPaymentTokenExpiresAt ||
      invoice.publicPaymentTokenExpiresAt <= new Date()
    ) {
      throw new NotFoundException('invoice payment link does not exist');
    }

    return invoice;
  }

  private getCustomerSafePaymentStatus(invoice: PublicInvoiceRecord) {
    if (invoice.status === InvoiceStatus.PAID) {
      return 'PAID';
    }

    if (invoice.payments.some((payment) => payment.status === PaymentStatus.PENDING_VERIFICATION)) {
      return 'PENDING_VERIFICATION';
    }

    if (invoice.status === InvoiceStatus.VOID) {
      return 'CLOSED';
    }

    return 'AWAITING_PAYMENT';
  }

  private createPaymentLinkEvent(
    transaction: Prisma.TransactionClient,
    input: {
      branchId: string;
      invoiceId: string;
      invoiceStatus: InvoiceStatus;
      type: NotificationEventType;
      linkStatus: 'ACTIVE' | 'REVOKED';
      expiresAt?: Date;
      revokedAt?: Date;
      createdByUserId?: string | null;
    },
  ) {
    return this.notificationEvents.createPaymentEvent(transaction, {
      branchId: input.branchId,
      type: input.type,
      entityType: 'INVOICE',
      entityId: input.invoiceId,
      createdByUserId: input.createdByUserId,
      payload: {
        eventVersion: 1,
        invoiceId: input.invoiceId,
        invoiceStatus: input.invoiceStatus,
        linkStatus: input.linkStatus,
        expiresAt: input.expiresAt?.toISOString() ?? null,
        revokedAt: input.revokedAt?.toISOString() ?? null,
      },
    });
  }

  private async findBranchScopedPayment(branchId: string, invoiceId: string, paymentId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        invoiceId,
        invoice: { job: { branchId } },
      },
      select: {
        id: true,
        status: true,
        paidAt: true,
        invoice: { select: { status: true } },
      },
    });

    if (!payment) {
      throw new NotFoundException('payment id does not exist');
    }

    return payment;
  }
}
