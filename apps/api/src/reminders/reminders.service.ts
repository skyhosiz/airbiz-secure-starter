// RTE: Builds branch-scoped reminder dry-run previews.
// Boundary: dry-run preview only; does not send LINE messages, use LINE tokens, persist queues, or verify payments.
import { BadRequestException, Injectable } from '@nestjs/common';
import { InvoiceStatus, JobStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type ReminderType = 'invoice' | 'job';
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

function formatScheduledStart(value: Date | null) {
  if (!value) {
    return 'ยังไม่ได้ระบุ';
  }

  return value.toLocaleString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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

function buildJobReminderMessage(input: {
  serviceType: string;
  scheduledStart: Date | null;
  serviceLocationLabel: string | null;
}) {
  return [
    'แจ้งเตือนนัดหมายบริการแอร์',
    `บริการ: ${input.serviceType}`,
    `วันเวลา: ${formatScheduledStart(input.scheduledStart)}`,
    `สถานที่: ${input.serviceLocationLabel?.trim() || 'ยังไม่ได้ระบุ'}`,
    'หากต้องการเปลี่ยนเวลานัด กรุณาติดต่อทีมงาน',
  ].join('\n');
}

@Injectable()
export class RemindersService {
  constructor(private readonly prisma: PrismaService) {}

  async buildDryRun(branchId: string, type: ReminderType) {
    if (type === 'invoice') {
      return this.buildInvoiceDryRun(branchId);
    }

    if (type === 'job') {
      return this.buildJobDryRun(branchId);
    }

    throw new BadRequestException('type must be invoice or job');
  }

  private async buildInvoiceDryRun(branchId: string) {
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
      type: 'invoice',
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

  private async buildJobDryRun(branchId: string) {
    const jobs = await this.prisma.job.findMany({
      where: {
        branchId,
        status: JobStatus.SCHEDULED,
        scheduledStart: { gte: new Date() },
      },
      orderBy: { scheduledStart: 'asc' },
      select: {
        id: true,
        serviceType: true,
        scheduledStart: true,
        status: true,
        customer: {
          select: {
            phone: true,
            lineUserId: true,
          },
        },
        serviceLocation: {
          select: {
            label: true,
          },
        },
      },
    });

    return {
      type: 'job',
      mode: 'dry_run',
      sent: false,
      candidates: jobs.map((job) => {
        const maskedLineUserId = maskLineUserId(job.customer.lineUserId);
        const recipientStatus: RecipientStatus = maskedLineUserId ? 'ready' : 'missing_line_user_id';

        return {
          jobId: job.id,
          jobStatus: job.status,
          serviceType: job.serviceType,
          scheduledStart: job.scheduledStart,
          serviceLocationLabel: job.serviceLocation.label,
          recipientStatus,
          recipient: {
            lineUserIdMasked: maskedLineUserId,
            phoneMasked: maskPhone(job.customer.phone),
          },
          messagePreview: buildJobReminderMessage({
            serviceType: job.serviceType,
            scheduledStart: job.scheduledStart,
            serviceLocationLabel: job.serviceLocation.label,
          }),
        };
      }),
    };
  }

}
