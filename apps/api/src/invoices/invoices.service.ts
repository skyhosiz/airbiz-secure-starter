// RTE: Handles branch-scoped invoice and manual payment verification writes.
// Boundary: Staff/manual payment only; does not call banks, render QR codes, run OCR, or issue tax receipts.
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, normalize, resolve, sep } from 'node:path';
import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InvoiceStatus, NotificationEventType, PaymentIntentStatus, PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationEventsService } from '../notifications/notification-events.service';
import {
  INVOICE_SLIP_EXTENSION_TO_MIME,
  INVOICE_SLIP_MIME_TO_EXTENSION,
  INVOICE_SLIP_SIZE_LIMIT_BYTES,
  UploadInvoiceSlipFile,
  assertInvoiceSlipSignature,
} from './invoice-slip.rules';
import { generatePublicPaymentToken, hashPublicPaymentToken, isPublicPaymentTokenHashMatch } from './public-payment-token';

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

const PUBLIC_PAYMENT_LINK_TTL_DAYS = 30;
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

function generatePaymentIntentReference() {
  return `PI-${randomUUID()}`;
}

function getPublicPaymentTokenExpiry(now = new Date()) {
  return new Date(now.getTime() + PUBLIC_PAYMENT_LINK_TTL_DAYS * 24 * 60 * 60 * 1000);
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
    private readonly config: ConfigService,
    private readonly notificationEvents: NotificationEventsService,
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
    const token = generatePublicPaymentToken();
    const expiresAt = getPublicPaymentTokenExpiry();

    await this.prisma.$transaction(async (transaction) => {
      const invoice = await this.findBranchScopedInvoice(branchId, invoiceId, transaction);
      await this.expireStalePaymentIntents(transaction, { branchId, invoiceId: invoice.id });

      await transaction.invoice.update({
        where: { id: invoiceId },
        data: {
          publicPaymentTokenHash: hashPublicPaymentToken(token),
          publicPaymentTokenCreatedAt: new Date(),
          publicPaymentTokenExpiresAt: expiresAt,
          publicPaymentTokenRevokedAt: null,
        },
        select: { id: true },
      });

      await this.createOrRefreshActivePaymentIntent(transaction, {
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

    const publicPath = `/pay/${token}`;
    const appUrl = this.config.get<string>('APP_URL')?.trim().replace(/\/$/, '') || null;

    return {
      token,
      publicPath,
      publicUrl: appUrl ? `${appUrl}${publicPath}` : null,
      expiresAt,
    };
  }

  async getPublicPaymentLinkMetadata(branchId: string, invoiceId: string) {
    const now = new Date();
    const invoice = await this.prisma.$transaction(async (transaction) => {
      const scopedInvoice = await this.findBranchScopedInvoice(branchId, invoiceId, transaction);
      await this.expireStalePaymentIntents(transaction, { branchId, invoiceId: scopedInvoice.id, now });
      return this.findBranchScopedInvoice(branchId, invoiceId, transaction);
    });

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

  async revokePublicPaymentLink(branchId: string, invoiceId: string, cancelledByUserId?: string) {
    const revokedAt = new Date();

    await this.prisma.$transaction(async (transaction) => {
      const invoice = await this.findBranchScopedInvoice(branchId, invoiceId, transaction);
      await this.expireStalePaymentIntents(transaction, { branchId, invoiceId: invoice.id, now: revokedAt });

      await transaction.invoice.update({
        where: { id: invoiceId },
        data: { publicPaymentTokenRevokedAt: revokedAt },
        select: { id: true },
      });

      await transaction.paymentIntent.updateMany({
        where: {
          branchId,
          invoiceId,
          status: PaymentIntentStatus.ACTIVE,
          expiresAt: { gt: revokedAt },
        },
        data: {
          status: PaymentIntentStatus.CANCELLED,
          cancelledAt: revokedAt,
          cancelledByUserId: cancelledByUserId ?? null,
        },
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

    return {
      enabled: false,
      status: 'REVOKED',
      revokedAt,
    };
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
      paymentIntent: this.getCustomerSafePaymentIntent(invoice),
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

    const { objectKey, targetPath } = await this.writeSlipFile(invoice.id, input.slip);

    try {
      const payment = await this.prisma.$transaction(async (transaction) => {
        const createdPayment = await transaction.payment.create({
          data: {
            invoiceId: invoice.id,
            method,
            status: PaymentStatus.PENDING_VERIFICATION,
            amount: input.amount,
            reference: input.reference?.trim() || null,
            slipObjectKey: objectKey,
            submittedAt: new Date(),
            paidAt: parseOptionalDate(input.paidAt, 'paidAt') ?? new Date(),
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
          branchId: invoice.job.branchId,
          invoiceId: invoice.id,
          invoiceStatus: invoice.status,
          payment: createdPayment,
        });

        return createdPayment;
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
      await rm(targetPath, { force: true }).catch(() => undefined);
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
      const payment = await transaction.payment.create({
        data: {
          invoiceId,
          method,
          status: PaymentStatus.PENDING_VERIFICATION,
          amount: input.amount,
          reference: input.reference?.trim() || null,
          slipObjectKey: normalizeSlipObjectKey(input.slipObjectKey),
          submittedAt: new Date(),
          paidAt: parseOptionalDate(input.paidAt, 'paidAt') ?? new Date(),
        },
      });

      await this.createPaymentSlipSubmittedEvent(transaction, {
        branchId,
        invoiceId,
        invoiceStatus: invoice.status,
        payment,
        createdByUserId,
      });

      return payment;
    });
  }

  async uploadPaymentSlip(branchId: string, invoiceId: string, input: UploadPaymentSlipInput, createdByUserId?: string) {
    requirePositiveMoney(input.amount, 'amount');
    const invoice = await this.findBranchScopedPayableInvoice(branchId, invoiceId);

    const method = input.method ?? PaymentMethod.PROMPTPAY;

    if (!PAYMENT_SLIP_METHODS.has(method)) {
      throw new BadRequestException('payment slip method must be PROMPTPAY or TRANSFER');
    }

    const { objectKey, targetPath } = await this.writeSlipFile(invoiceId, input.slip);

    try {
      return await this.prisma.$transaction(async (transaction) => {
        const payment = await transaction.payment.create({
          data: {
            invoiceId,
            method,
            status: PaymentStatus.PENDING_VERIFICATION,
            amount: input.amount,
            reference: input.reference?.trim() || null,
            slipObjectKey: objectKey,
            submittedAt: new Date(),
            paidAt: parseOptionalDate(input.paidAt, 'paidAt') ?? new Date(),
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
          branchId,
          invoiceId,
          invoiceStatus: invoice.status,
          payment,
          createdByUserId,
        });

        return payment;
      });
    } catch (caught) {
      await rm(targetPath, { force: true }).catch(() => undefined);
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

    const uploadRoot = this.getUploadRoot('view');
    const filePath = this.resolveObjectKeyPath(uploadRoot, payment.slipObjectKey, 'invalid payment slip path');
    const contentType = INVOICE_SLIP_EXTENSION_TO_MIME[extname(payment.slipObjectKey).toLowerCase()];

    if (!contentType) {
      throw new InternalServerErrorException('unsupported stored payment slip type');
    }

    try {
      const fileStat = await stat(filePath);

      if (!fileStat.isFile()) {
        throw new NotFoundException('payment slip file does not exist');
      }
    } catch (caught) {
      if (caught instanceof NotFoundException) {
        throw caught;
      }

      throw new NotFoundException('payment slip file does not exist');
    }

    return { filePath, contentType };
  }

  async verifyPayment(branchId: string, invoiceId: string, paymentId: string, verifiedById: string) {
    const payment = await this.findBranchScopedPayment(branchId, invoiceId, paymentId);

    if (payment.status !== PaymentStatus.PENDING_VERIFICATION) {
      throw new BadRequestException('payment must be pending verification');
    }

    const verifiedAt = new Date();

    return this.prisma.$transaction(async (transaction) => {
      const verifiedPayment = await transaction.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.VERIFIED,
          verifiedAt,
          verifiedById,
          rejectionReason: null,
        },
      });

      await transaction.invoice.update({
        where: { id: invoiceId },
        data: {
          status: InvoiceStatus.PAID,
          paidAt: payment.paidAt ?? verifiedAt,
        },
      });

      await this.createPaymentReviewedEvent(transaction, {
        branchId,
        invoiceId,
        invoiceStatus: InvoiceStatus.PAID,
        payment: verifiedPayment,
        type: NotificationEventType.PAYMENT_VERIFIED,
        createdByUserId: verifiedById,
      });

      return verifiedPayment;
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
      const rejectedPayment = await transaction.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.REJECTED,
          rejectionReason,
        },
      });

      await this.createPaymentReviewedEvent(transaction, {
        branchId,
        invoiceId,
        invoiceStatus: payment.invoice.status,
        payment: rejectedPayment,
        type: NotificationEventType.PAYMENT_REJECTED,
        createdByUserId: rejectedByUserId,
      });

      return rejectedPayment;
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

  private getCustomerSafePaymentIntent(invoice: PublicInvoiceRecord) {
    const activeIntent = invoice.paymentIntents.find((paymentIntent) => paymentIntent.expiresAt > new Date());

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

  private async createOrRefreshActivePaymentIntent(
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
        reference: generatePaymentIntentReference(),
        destinationAccountLabel: null,
        expiresAt: input.expiresAt,
        createdByUserId: input.createdByUserId ?? null,
      },
      select: { id: true },
    });
  }

  private async expireStalePaymentIntents(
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

  private getUploadRoot(action: 'upload' | 'view') {
    const uploadLocalDir = this.config.get<string>('UPLOAD_LOCAL_DIR')?.trim();

    if (!uploadLocalDir) {
      throw new InternalServerErrorException(`UPLOAD_LOCAL_DIR is required for dev payment slip ${action}`);
    }

    return resolve(uploadLocalDir);
  }

  private resolveObjectKeyPath(uploadRoot: string, objectKey: string, errorMessage: string) {
    const relativePath = normalize(objectKey);
    const targetPath = resolve(uploadRoot, relativePath);

    if (targetPath !== uploadRoot && !targetPath.startsWith(`${uploadRoot}${sep}`)) {
      throw new InternalServerErrorException(errorMessage);
    }

    return targetPath;
  }

  private async writeSlipFile(invoiceId: string, slip?: UploadInvoiceSlipFile) {
    if (!slip?.buffer || !slip.mimetype || typeof slip.size !== 'number') {
      throw new BadRequestException('payment slip image is required');
    }

    if (slip.size <= 0) {
      throw new BadRequestException('payment slip image is empty');
    }

    if (slip.size > INVOICE_SLIP_SIZE_LIMIT_BYTES) {
      throw new BadRequestException('payment slip image must be 5 MB or smaller');
    }

    const extension = INVOICE_SLIP_MIME_TO_EXTENSION[slip.mimetype];

    if (!extension) {
      throw new BadRequestException('payment slip image must be image/jpeg, image/png, or image/webp');
    }

    assertInvoiceSlipSignature(slip);

    const uploadRoot = this.getUploadRoot('upload');
    const paymentId = randomUUID();
    const randomSuffix = randomBytes(8).toString('hex');
    const objectKey = `payment-slips/${randomBytes(12).toString('hex')}/${paymentId}-${randomSuffix}.${extension}`;
    const targetPath = this.resolveObjectKeyPath(uploadRoot, objectKey, 'invalid payment slip upload path');

    await mkdir(dirname(targetPath), { recursive: true });
    await writeFile(targetPath, slip.buffer, { flag: 'wx' });

    return { objectKey, targetPath };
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
