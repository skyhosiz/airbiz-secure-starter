// RTE: Handles branch-scoped invoice and manual payment verification writes.
// Boundary: Staff/manual payment only; does not call banks, render QR codes, run OCR, or issue tax receipts.
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InvoiceStatus, PaymentMethod, PaymentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  INVOICE_SLIP_EXTENSION_TO_MIME,
  INVOICE_SLIP_MIME_TO_EXTENSION,
  INVOICE_SLIP_SIZE_LIMIT_BYTES,
  UploadInvoiceSlipFile,
} from './invoice-slip.rules';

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
} satisfies Prisma.InvoiceInclude;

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
    private readonly config: ConfigService,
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

  async submitPaymentSlip(branchId: string, invoiceId: string, input: SubmitPaymentSlipInput) {
    requirePositiveMoney(input.amount, 'amount');

    await this.findBranchScopedPayableInvoice(branchId, invoiceId);
    const method = input.method ?? PaymentMethod.PROMPTPAY;

    if (!PAYMENT_SLIP_METHODS.has(method)) {
      throw new BadRequestException('payment slip method must be PROMPTPAY or TRANSFER');
    }

    return this.prisma.payment.create({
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
  }

  async uploadPaymentSlip(branchId: string, invoiceId: string, input: UploadPaymentSlipInput) {
    requirePositiveMoney(input.amount, 'amount');
    await this.findBranchScopedPayableInvoice(branchId, invoiceId);

    const method = input.method ?? PaymentMethod.PROMPTPAY;

    if (!PAYMENT_SLIP_METHODS.has(method)) {
      throw new BadRequestException('payment slip method must be PROMPTPAY or TRANSFER');
    }

    const { objectKey, targetPath } = await this.writeSlipFile(invoiceId, input.slip);

    try {
      return await this.prisma.payment.create({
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

      return verifiedPayment;
    });
  }

  async rejectPayment(branchId: string, invoiceId: string, paymentId: string, input: RejectPaymentInput) {
    const payment = await this.findBranchScopedPayment(branchId, invoiceId, paymentId);
    const rejectionReason = input.rejectionReason.trim();

    if (!rejectionReason) {
      throw new BadRequestException('rejectionReason is required');
    }

    if (payment.status !== PaymentStatus.PENDING_VERIFICATION) {
      throw new BadRequestException('payment must be pending verification');
    }

    return this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.REJECTED,
        rejectionReason,
      },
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

    const uploadRoot = this.getUploadRoot('upload');
    const paymentId = randomUUID();
    const randomSuffix = randomBytes(8).toString('hex');
    const objectKey = `payment-slips/${invoiceId}/${paymentId}-${randomSuffix}.${extension}`;
    const targetPath = this.resolveObjectKeyPath(uploadRoot, objectKey, 'invalid payment slip upload path');

    await mkdir(join(uploadRoot, 'payment-slips', invoiceId), { recursive: true });
    await writeFile(targetPath, slip.buffer);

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
      },
    });

    if (!payment) {
      throw new NotFoundException('payment id does not exist');
    }

    return payment;
  }
}
