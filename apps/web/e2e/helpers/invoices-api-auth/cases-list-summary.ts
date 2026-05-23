// RTE: Invoices bounded list-summary API cases.
// Boundary: read-only list assertions only; does not verify or reject payments.
import { expect, type APIRequestContext } from '@playwright/test';
import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { authenticateApiRequest, getApiURL } from '../auth';
import { createJobFixture } from './job-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { getFixturesOrSkip, setupState } from './state';
import type { InvoiceListSummaryResponse } from './types';

const LIST_OVERFLOW_COUNT = 55;

async function createOverflowInvoices(branchId: string) {
  const suffix = uniqueSuffix();
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      for (let index = 0; index < LIST_OVERFLOW_COUNT; index += 1) {
        const jobId = await createJobFixture(transaction, branchId, `${suffix}-${index}`, `List summary ${index}`);
        const invoice = await transaction.invoice.create({
          data: {
            jobId,
            invoiceNumber: `INV-LIST-${suffix}-${index}`.slice(0, 64),
            status: 'ISSUED',
            subtotal: 1000 + index,
            taxAmount: 70,
            total: 1070 + index,
            issuedAt: new Date(Date.now() + index),
          },
          select: { id: true },
        });
        setupState.createdInvoiceIds.push(invoice.id);

        if (index === LIST_OVERFLOW_COUNT - 1) {
          const oldPayment = await transaction.payment.create({
            data: {
              invoiceId: invoice.id,
              method: 'PROMPTPAY',
              status: 'REJECTED',
              amount: 1070,
              reference: `old-${suffix}`,
              slipObjectKey: `e2e/invoices/${suffix}/old.jpg`,
              submittedAt: new Date(Date.now() - 1000),
              paidAt: new Date(Date.now() - 1000),
            },
            select: { id: true },
          });
          setupState.createdPaymentIds.push(oldPayment.id);
          const latestPayment = await transaction.payment.create({
            data: {
              invoiceId: invoice.id,
              method: 'TRANSFER',
              status: 'PENDING_VERIFICATION',
              amount: 1070,
              reference: `latest-${suffix}`,
              slipObjectKey: `e2e/invoices/${suffix}/latest.jpg`,
              submittedAt: new Date(),
              paidAt: new Date(),
            },
            select: { id: true },
          });
          setupState.createdPaymentIds.push(latestPayment.id);
        }
      }
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function listSummaryIsBoundedAndNarrow(request: APIRequestContext) {
  const apiURL = getApiURL();
  const { branchA, branchB, accountantCredentials } = getFixturesOrSkip();
  await createOverflowInvoices(branchA.branchId);
  await authenticateApiRequest(request, accountantCredentials);

  const summaryResponse = await request.get(`${apiURL}/invoices/list-summary`);
  expect(summaryResponse.status()).toBe(200);
  const summary = (await summaryResponse.json()) as InvoiceListSummaryResponse;
  expect(summary.totalInvoices).toBeGreaterThanOrEqual(LIST_OVERFLOW_COUNT);
  expect(summary.rowLimit).toBe(50);
  expect(summary.invoices.length).toBeLessThanOrEqual(50);
  expect(summary.invoices.some((invoice) => invoice.id === branchB.branchScopeInvoiceId)).toBeFalsy();
  expect(summary.invoices.every((invoice) => invoice.payments.length <= 1)).toBeTruthy();

  const invoiceWithPayment = summary.invoices.find((invoice) => invoice.payments.length === 1);
  expect(invoiceWithPayment?.payments[0].status).toBe('PENDING_VERIFICATION');
  expect(Object.prototype.hasOwnProperty.call(invoiceWithPayment?.payments[0] ?? {}, 'slipObjectKey')).toBeFalsy();
}
