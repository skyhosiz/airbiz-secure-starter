// RTE: Prisma fixture factories for jobs API auth E2E.
// Boundary: creates self-contained test rows only; no product jobs behavior.
import { randomBytes } from 'node:crypto';
import { createPrismaClient, hashPassword, type LoginCredentials, uniqueSuffix } from '../self-contained-fixtures';
import { jobsApiAuthState } from './state';
import type { BranchFixture, PrismaClientLike, UserRole } from './types';

export function futureScheduledStart(offsetHours = 1) {
  return new Date(Date.now() + offsetHours * 60 * 60 * 1000);
}

export function buildJobsApiCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();
  return { email: `${prefix}-${suffix}@example.com`, password: `Jobs-${suffix}-Aa1!` };
}

export function createJobsApiPrismaClient() {
  return createPrismaClient<PrismaClientLike>();
}

export async function createJobsApiUserFixture(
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
  jobsApiAuthState.createdUserIds.push(user.id);
  return user;
}

export async function createJobsBranchFixture(
  prisma: PrismaClientLike,
  branchId: string,
  branchName: string,
  technicianId: string,
  suffix: string,
): Promise<BranchFixture> {
  const customer = await prisma.customer.create({
    data: { branchId, fullName: `Jobs E2E Customer ${suffix}`, phone: `080${randomBytes(4).toString('hex').slice(0, 7)}` },
    select: { id: true },
  });
  jobsApiAuthState.createdCustomerIds.push(customer.id);
  const serviceLocation = await prisma.serviceLocation.create({
    data: { customerId: customer.id, label: `Jobs E2E Location ${branchName}`, addressLine1: `Jobs E2E Address ${suffix}` },
    select: { id: true },
  });
  jobsApiAuthState.createdServiceLocationIds.push(serviceLocation.id);
  const airconUnit = await prisma.airconUnit.create({
    data: { customerId: customer.id, serviceLocationId: serviceLocation.id, brand: 'E2E', model: `Model ${suffix}` },
    select: { id: true },
  });
  jobsApiAuthState.createdAirconUnitIds.push(airconUnit.id);
  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      airconUnitId: airconUnit.id,
      technicianId,
      serviceType: `E2E branch scoped fixture job ${suffix}`,
      scheduledStart: futureScheduledStart(1),
    },
    select: { id: true },
  });
  jobsApiAuthState.createdJobIds.push(job.id);
  return { branchId, jobId: job.id, customerId: customer.id, serviceLocationId: serviceLocation.id, airconUnitId: airconUnit.id, technicianId };
}
