// RTE: Builds branch-scoped invoice reminder dry-run previews.
// Boundary: dry-run preview only; does not send LINE messages, use LINE tokens, persist queues, or verify payments.
import { BadRequestException, Injectable } from '@nestjs/common';
import { InvoiceStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type ReminderType = 'invoice';
type RecipientStatus = 'ready' | 'missing_line_user_id';

const UNPAID_INVOICE_STATUSES = [InvoiceStatus.ISSUED, InvoiceStatus.OVERDUE];

function formatMoney(value: unknown) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return String(value);
  }

  return parsed.toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDueDate(value: Date | null) {
  if (!value) {
    return 'ยังไม่ได้ระบุ';
  }

  return value.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function maskLineUserId(value: string | null) {
  const trimmed = value?.trim();

  if (!trimmed) {
    return null;
  }

  return `${trimmed.slice(0, 4)}...${trimmed.slice(-4)}`;
}

function maskPhone(value: string) {
  const digits = value.replace(/\D/g, '');

  if (digits.length < 4) {
    return null;
  }

  return `***${digits.slice(-4)}`;
}

function buildInvoiceReminderMessage(input: { invoiceNumber: string; total: unknown; dueAt: Date | null }) {
  return [
    `แจ้งเตือนใบแจ้งหนี้ ${input.invoiceNumber}`,
    `ยอดชำระ ${formatMoney(input.total)} บาท`,
    `กำหนดชำระ: ${formatDueDate(input.dueAt)}`,
    'ชำระผ่าน PromptPay/โอนธนาคาร แล้วส่งสลิปให้ทีมงานตรวจสอบ',
    'ระบบจะเปลี่ยนสถานะหลัง staff ยืนยันกับรายการเงินจริงเท่านั้น',
  ].join('\n');
}

@Injectable()
export class RemindersService {
  constructor(private readonly prisma: PrismaService) {}

  async buildDryRun(branchId: string, type: ReminderType) {
    if (type !== 'invoice') {
      throw new BadRequestException('type must be invoice');
    }

    const invoices = await this.prisma.invoice.findMany({
      where: {
        status: { in: UNPAID_INVOICE_STATUSES },
        job: { branchId },
      },
      orderBy: [{ dueAt: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        invoiceNumber: true,
        status: true,
        total: true,
        dueAt: true,
        job: {
          select: {
            id: true,
            customer: {
              select: {
                fullName: true,
                phone: true,
                lineUserId: true,
              },
            },
          },
        },
      },
    });

    return {
      type,
      mode: 'dry_run',
      sent: false,
      candidates: invoices.map((invoice) => {
        const maskedLineUserId = maskLineUserId(invoice.job.customer.lineUserId);
        const recipientStatus: RecipientStatus = maskedLineUserId ? 'ready' : 'missing_line_user_id';

        return {
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          invoiceStatus: invoice.status,
          customerName: invoice.job.customer.fullName,
          recipientStatus,
          recipient: {
            lineUserIdMasked: maskedLineUserId,
            phoneMasked: maskPhone(invoice.job.customer.phone),
          },
          messagePreview: buildInvoiceReminderMessage({
            invoiceNumber: invoice.invoiceNumber,
            total: invoice.total,
            dueAt: invoice.dueAt,
          }),
        };
      }),
    };
  }
}
