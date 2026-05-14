// RTE: Prisma fixture factories for service jobs summary report E2E.
// Boundary: creates self-contained test rows only; no product report behavior.
import { randomBytes } from 'node:crypto';
import { createPrismaClient, hashPassword, type LoginCredentials, uniqueSuffix } from '../self-contained-fixtures';
import { reportsServiceJobsSummaryState } from './state';
import type { JobStatus, PrismaClientLike, UserRole } from './types';

export function createReportsServiceJobsSummaryPrismaClient() {
  return createPrismaClient<PrismaClientLike>();
}

export function buildReportsServiceJobsSummaryCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();
  return { email: `${prefix}-${suffix}@example.com`, password: `Reports-${suffix}-Aa1!` };
}

export async function createReportsUserFixture(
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
  reportsServiceJobsSummaryState.createdUserIds.push(user.id);
  return user;
}

async function createJobRelations(prisma: PrismaClientLike, branchId: string, suffix: string) {
  const customer = await prisma.customer.create({
    data: { branchId, fullName: `Reports E2E Customer ${suffix}`, phone: `081${randomBytes(4).toString('hex').slice(0, 7)}` },
    select: { id: true },
  });
  reportsServiceJobsSummaryState.createdCustomerIds.push(customer.id);
  const serviceLocation = await prisma.serviceLocation.create({
    data: { customerId: customer.id, label: `Reports E2E Location ${suffix}`, addressLine1: `Reports E2E Address ${suffix}` },
    select: { id: true },
  });
  reportsServiceJobsSummaryState.createdServiceLocationIds.push(serviceLocation.id);
  const airconUnit = await prisma.airconUnit.create({
    data: { customerId: customer.id, serviceLocationId: serviceLocation.id, brand: 'E2E', model: `Reports ${suffix}` },
    select: { id: true },
  });
  reportsServiceJobsSummaryState.createdAirconUnitIds.push(airconUnit.id);
  return { customerId: customer.id, serviceLocationId: serviceLocation.id, airconUnitId: airconUnit.id };
}

export async function createReportJob(
  prisma: PrismaClientLike,
  input: { branchId: string; technicianId?: string; status: JobStatus; scheduledStart: string; suffix: string },
) {
  const relations = await createJobRelations(prisma, input.branchId, `${input.suffix}-${input.status}`);
  const job = await prisma.job.create({
    data: {
      ...relations,
      branchId: input.branchId,
      technicianId: input.technicianId,
      serviceType: `Reports E2E ${input.status} ${input.suffix}`,
      scheduledStart: new Date(`${input.scheduledStart}T09:00:00.000Z`),
      status: input.status,
    },
    select: { id: true },
  });
  reportsServiceJobsSummaryState.createdJobIds.push(job.id);
  return job.id;
}
