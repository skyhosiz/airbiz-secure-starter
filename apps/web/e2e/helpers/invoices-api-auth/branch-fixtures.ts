// RTE: Invoices API auth branch fixture creation.
// Boundary: Branch A/B isolation data only.
import { createJobFixture } from './job-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';
import type { BranchFixture } from './types';

export async function createBranchFixture(prisma: PrismaClientLike, branchId: string, suffix: string, label: string) {
  const invoiceJobId = await createJobFixture(prisma, branchId, suffix, `${label} invoice`);
  const rejectJobId = await createJobFixture(prisma, branchId, suffix, `${label} reject`);
  const branchScopeJobId = await createJobFixture(prisma, branchId, suffix, `${label} branch scope`);

  return {
    branchId,
    invoiceJobId,
    rejectJobId,
    branchScopeJobId,
  };
}

export async function createBranchBInvoiceAndPayment(
  prisma: PrismaClientLike,
  branchB: BranchFixture,
  suffix: string,
) {
  const invoice = await prisma.invoice.create({
    data: {
      jobId: branchB.branchScopeJobId,
      invoiceNumber: `INV-B-${suffix}`,
      status: 'ISSUED',
      subtotal: 1200,
      taxAmount: 84,
      total: 1284,
      issuedAt: new Date(),
    },
    select: { id: true },
  });
  setupState.createdInvoiceIds.push(invoice.id);

  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      method: 'PROMPTPAY',
      status: 'PENDING_VERIFICATION',
      amount: 1284,
      reference: `branch-b-${suffix}`,
      slipObjectKey: `e2e/invoices/${suffix}/branch-b-slip.jpg`,
      submittedAt: new Date(),
      paidAt: new Date(),
    },
    select: { id: true },
  });
  setupState.createdPaymentIds.push(payment.id);

  branchB.branchScopeInvoiceId = invoice.id;
  branchB.branchScopePaymentId = payment.id;
}
