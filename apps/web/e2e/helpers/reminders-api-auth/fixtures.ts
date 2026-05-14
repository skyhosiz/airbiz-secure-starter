// RTE: Prisma fixture factories for reminders API auth E2E.
// Boundary: creates self-contained test rows only; no product reminder behavior.
import { randomBytes } from 'node:crypto';
import { hashPassword, type LoginCredentials } from '../self-contained-fixtures';
import { remindersApiAuthState } from './state';
import type { InvoiceStatus, JobStatus, PrismaClientLike, UserRole } from './types';

export async function createUserFixture(
  prisma: PrismaClientLike,
  branchId: string,
  role: UserRole,
  credentials: LoginCredentials,
  fullName: string,
) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName,
      email: credentials.email,
      passwordHash: await hashPassword(credentials.password),
      passwordResetRequired: false,
      passwordChangedAt: null,
      passwordResetRequiredAt: null,
      passwordResetExpiresAt: null,
      role,
      isActive: true,
    },
    select: { id: true },
  });
  remindersApiAuthState.createdUserIds.push(user.id);
}

export async function createInvoiceFixture(
  prisma: PrismaClientLike,
  branchId: string,
  suffix: string,
  label: string,
  status: InvoiceStatus,
  lineUserId: string | null,
) {
  const phone = label === 'issued' && remindersApiAuthState.fullPhone ? remindersApiAuthState.fullPhone : `089${randomBytes(4).toString('hex').slice(0, 7)}`;
  const customer = await prisma.customer.create({ data: { branchId, fullName: `Reminder Customer ${label} ${suffix}`, phone, lineUserId }, select: { id: true } });
  remindersApiAuthState.createdCustomerIds.push(customer.id);
  const serviceLocation = await prisma.serviceLocation.create({
    data: { customerId: customer.id, label: `Reminder Location ${label}`, addressLine1: `Reminder Address ${suffix}` },
    select: { id: true },
  });
  remindersApiAuthState.createdServiceLocationIds.push(serviceLocation.id);
  const job = await prisma.job.create({
    data: { branchId, customerId: customer.id, serviceLocationId: serviceLocation.id, serviceType: `Reminder ${label}`, scheduledStart: new Date(Date.now() + 60 * 60 * 1000) },
    select: { id: true },
  });
  remindersApiAuthState.createdJobIds.push(job.id);
  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-REM-${label.toUpperCase()}-${suffix}`,
      status,
      subtotal: 1000,
      taxAmount: 70,
      total: 1070,
      issuedAt: new Date(),
      dueAt: label === 'missing-line' ? null : new Date(Date.now() + 24 * 60 * 60 * 1000),
      paidAt: status === 'PAID' ? new Date() : null,
    },
    select: { id: true, invoiceNumber: true },
  });
  remindersApiAuthState.createdInvoiceIds.push(invoice.id);
  return invoice;
}

export async function createJobReminderFixture(
  prisma: PrismaClientLike,
  branchId: string,
  suffix: string,
  label: string,
  status: JobStatus,
  scheduledStart: Date,
  lineUserId: string | null,
) {
  const phone = label === 'upcoming' && remindersApiAuthState.fullPhone ? remindersApiAuthState.fullPhone : `088${randomBytes(4).toString('hex').slice(0, 7)}`;
  const customer = await prisma.customer.create({ data: { branchId, fullName: `Job Reminder Customer ${label} ${suffix}`, phone, lineUserId }, select: { id: true } });
  remindersApiAuthState.createdCustomerIds.push(customer.id);
  const locationLabel = `Job Reminder Location ${label}`;
  const serviceLocation = await prisma.serviceLocation.create({ data: { customerId: customer.id, label: locationLabel, addressLine1: `Job Reminder Address ${suffix}` }, select: { id: true } });
  remindersApiAuthState.createdServiceLocationIds.push(serviceLocation.id);
  const serviceType = `Job Reminder Service ${label} ${suffix}`;
  const job = await prisma.job.create({ data: { branchId, customerId: customer.id, serviceLocationId: serviceLocation.id, serviceType, scheduledStart, status }, select: { id: true } });
  remindersApiAuthState.createdJobIds.push(job.id);
  return { id: job.id, serviceType, locationLabel };
}
