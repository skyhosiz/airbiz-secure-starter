// RTE: Shared customer/location/job/invoice fixture primitive for payment E2E setup.
// Boundary: creates local/dev fixture rows only; no payment state transition behavior.
import { randomBytes } from 'node:crypto';
import type { PaymentFixturePrismaClientLike } from './payment-e2e-fixture-prisma';
import type { CreateInvoiceWorkOrderOptions, InvoiceWorkOrderFixture, PaymentFixtureIds } from './payment-e2e-fixture-types';

function randomThaiPhone() {
  return `08${Math.floor(10000000 + Math.random() * 90000000)}`;
}

export function randomInvoiceUiPhone() {
  return `080${randomBytes(4).toString('hex').slice(0, 7)}`;
}

export function futureDate(offsetMs: number) {
  return new Date(Date.now() + offsetMs);
}

export async function createInvoiceWorkOrderFixture(
  prisma: PaymentFixturePrismaClientLike,
  ids: PaymentFixtureIds,
  branchId: string,
  options: CreateInvoiceWorkOrderOptions,
): Promise<InvoiceWorkOrderFixture> {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: options.customerFullName,
      phone: options.customerPhone ?? randomThaiPhone(),
      ...(options.customerNotes ? { notes: options.customerNotes } : {}),
    },
    select: { id: true },
  });
  ids.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: options.serviceLocationLabel,
      addressLine1: options.serviceLocationAddressLine1,
    },
    select: { id: true },
  });
  ids.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: options.serviceType,
      scheduledStart: options.scheduledStart,
      ...(options.problemSummary ? { problemSummary: options.problemSummary } : {}),
      ...(options.technicianNotes ? { technicianNotes: options.technicianNotes } : {}),
      ...(options.internalCost !== undefined ? { internalCost: options.internalCost } : {}),
      ...(options.customerPrice !== undefined ? { customerPrice: options.customerPrice } : {}),
    },
    select: { id: true },
  });
  ids.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: options.invoiceNumber,
      status: options.invoiceStatus,
      subtotal: options.subtotal,
      taxAmount: options.taxAmount,
      total: options.total,
      issuedAt: options.issuedAt,
      ...(options.dueAt ? { dueAt: options.dueAt } : {}),
    },
    select: options.selectJobId ? { id: true, invoiceNumber: true, jobId: true } : { id: true, invoiceNumber: true },
  });
  ids.createdInvoiceIds.push(invoice.id);

  return {
    branchId,
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    jobId: invoice.jobId ?? job.id,
  };
}
