// RTE: Builds bounded branch-scoped invoice list summaries for staff invoice list pages.
// Boundary: read-only list query only; must not change invoice detail or payment decisions.
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const INVOICE_LIST_ROW_LIMIT = 50;

const INVOICE_LIST_SUMMARY_SELECT = {
  id: true,
  jobId: true,
  invoiceNumber: true,
  status: true,
  total: true,
  issuedAt: true,
  job: {
    select: {
      id: true,
      serviceType: true,
      customer: { select: { fullName: true } },
      serviceLocation: { select: { label: true } },
    },
  },
  payments: {
    orderBy: { createdAt: 'desc' },
    take: 1,
    select: {
      id: true,
      invoiceId: true,
      method: true,
      status: true,
      amount: true,
    },
  },
} satisfies Prisma.InvoiceSelect;

@Injectable()
export class InvoicesListSummaryService {
  constructor(private readonly prisma: PrismaService) {}

  async getListSummary(branchId: string) {
    const [totalInvoices, invoices] = await Promise.all([
      this.prisma.invoice.count({ where: { job: { branchId } } }),
      this.prisma.invoice.findMany({
        where: { job: { branchId } },
        orderBy: { createdAt: 'desc' },
        take: INVOICE_LIST_ROW_LIMIT,
        select: INVOICE_LIST_SUMMARY_SELECT,
      }),
    ]);

    return { totalInvoices, rowLimit: INVOICE_LIST_ROW_LIMIT, invoices };
  }
}
