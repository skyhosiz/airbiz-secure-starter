// RTE: Invoice fixture helpers for staff payment-link controls E2E.
// Boundary: local/dev test data setup only; no product behavior.
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';

export async function createInvoiceFixture(prisma: PrismaClientLike, branchId: string, suffix: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `E2E Staff Link Customer ${suffix}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `internal notes must not render ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Staff link safe location ${suffix}`,
      addressLine1: `Internal address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Aircon cleaning staff link ${suffix}`,
      scheduledStart: new Date(Date.now() + 24 * 60 * 60 * 1000),
      problemSummary: `internal problem summary must not render ${suffix}`,
      technicianNotes: `private technician notes must not render ${suffix}`,
      internalCost: 111,
      customerPrice: 222,
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-STAFF-LINK-${suffix}`.toUpperCase().slice(0, 64),
      status: 'ISSUED',
      subtotal: 1000,
      taxAmount: 70,
      total: 1070,
      issuedAt: new Date(),
      dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    select: { id: true, invoiceNumber: true },
  });
  setupState.createdInvoiceIds.push(invoice.id);

  return {
    branchId,
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
  };
}
