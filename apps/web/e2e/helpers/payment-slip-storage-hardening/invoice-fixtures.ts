// RTE: Invoice fixture helpers for payment slip storage hardening E2E.
// Boundary: local/dev test data setup only; no product behavior.
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';

export async function createInvoiceFixture(prisma: PrismaClientLike, branchId: string, suffix: string, label: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Slip Hardening Customer ${label}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `Slip hardening note ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: { customerId: customer.id, label: `Slip hardening location ${label}`, addressLine1: '123 Storage Safety Road' },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Aircon cleaning slip hardening ${label}`,
      scheduledStart: new Date(Date.now() + 24 * 60 * 60 * 1000),
      problemSummary: 'E2E payment slip storage hardening',
      technicianNotes: 'Do not expose storage evidence internals',
      internalCost: 500,
      customerPrice: 1070,
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-SLIP-HARDEN-${suffix}-${label}`.toUpperCase(),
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

  return invoice;
}
