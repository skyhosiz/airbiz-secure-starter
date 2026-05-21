// RTE: Prisma fixture factories for SEC-01 technician branch-isolation E2E.
// Boundary: creates self-contained local/dev test rows only.
import { randomBytes } from 'node:crypto';
import { buildCredentials, createPrismaClient, hashPassword, type LoginCredentials, uniqueSuffix } from '../self-contained-fixtures';
import { technicianBranchIsolationState } from './state';
import type { BranchFixture, UserRole } from './types';
import type { PrismaClientLike } from './prisma-types';

export function createTechnicianBranchIsolationPrismaClient() {
  return createPrismaClient<PrismaClientLike>();
}

export function buildRoleCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();
  return { email: `${prefix}-${suffix}@example.com`, password: `Sec01-${suffix}-Aa1!` };
}

export function buildStaffCredentials() {
  return {
    OWNER: buildRoleCredentials('sec01-owner'),
    ADMIN: buildRoleCredentials('sec01-admin'),
    DISPATCHER: buildRoleCredentials('sec01-dispatcher'),
  };
}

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
  technicianBranchIsolationState.createdUserIds.push(user.id);
  return user;
}

export async function createBranchFixture(
  prisma: PrismaClientLike,
  branchId: string,
  label: string,
  technicianId: string,
  suffix: string,
): Promise<BranchFixture> {
  const customer = await prisma.customer.create({
    data: { branchId, fullName: `SEC01 Customer ${label} ${suffix}`, phone: `081${randomBytes(4).toString('hex').slice(0, 7)}` },
    select: { id: true },
  });
  technicianBranchIsolationState.createdCustomerIds.push(customer.id);
  const serviceLocation = await prisma.serviceLocation.create({
    data: { customerId: customer.id, label: `SEC01 Location ${label}`, addressLine1: `SEC01 Address ${suffix}` },
    select: { id: true },
  });
  technicianBranchIsolationState.createdServiceLocationIds.push(serviceLocation.id);
  const airconUnit = await prisma.airconUnit.create({
    data: { customerId: customer.id, serviceLocationId: serviceLocation.id, brand: 'SEC01', model: `Model ${suffix}` },
    select: { id: true },
  });
  technicianBranchIsolationState.createdAirconUnitIds.push(airconUnit.id);
  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      airconUnitId: airconUnit.id,
      technicianId,
      serviceType: `SEC01 branch isolation job ${label} ${suffix}`,
      scheduledStart: new Date(Date.now() + 60 * 60 * 1000),
    },
    select: { id: true },
  });
  technicianBranchIsolationState.createdJobIds.push(job.id);
  return { branchId, technicianId, jobId: job.id };
}

export function buildTechnicianCredentials(label: string) {
  return buildCredentials(`sec01-${label}-technician`);
}
