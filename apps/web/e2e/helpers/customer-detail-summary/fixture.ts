// RTE: Creates bounded customer detail-summary fixtures.
// Boundary: local E2E data only; must not bypass production API authorization checks.
import { randomBytes } from 'node:crypto';
import { expect } from '@playwright/test';
import { buildCredentials, createPrismaClient, hashPassword } from '../self-contained-fixtures';
import type { CustomerDetailSummaryFixture, CustomerDetailSummaryRole } from './types';

type IdResult = Promise<{ id: string }>;
type PrismaClientLike = {
  branch: { create(args: { data: { id: string; name: string }; select: { id: true } }): IdResult; deleteMany(args: unknown): Promise<unknown> };
  customer: { create(args: { data: { branchId: string; fullName: string; phone: string; notes?: string }; select: { id: true } }): IdResult; deleteMany(args: unknown): Promise<unknown> };
  serviceLocation: { create(args: { data: { customerId: string; label: string; addressLine1: string; district: string; province: string; postalCode: string }; select: { id: true } }): IdResult; deleteMany(args: unknown): Promise<unknown> };
  airconUnit: { create(args: { data: { customerId: string; serviceLocationId: string; brand: string; model: string; serialNumber: string; btu: number; notes: string }; select: { id: true } }): IdResult; deleteMany(args: unknown): Promise<unknown> };
  job: { create(args: { data: { branchId: string; customerId: string; serviceLocationId: string; airconUnitId: string; serviceType: string; scheduledStart: Date; status: string }; select: { id: true } }): IdResult; deleteMany(args: unknown): Promise<unknown> };
  user: { create(args: { data: { branchId: string; fullName: string; email: string; passwordHash: string; passwordResetRequired: boolean; passwordChangedAt: null; passwordResetRequiredAt: null; passwordResetExpiresAt: null; role: CustomerDetailSummaryRole; isActive: boolean }; select: { id: true } }): IdResult; deleteMany(args: unknown): Promise<unknown> };
  auditLog: { deleteMany(args: unknown): Promise<unknown> };
  $disconnect(): Promise<void>;
};

function uniqueSuffix() {
  return `${Date.now()}-${randomBytes(4).toString('hex')}`;
}

function buildRoleCredentials() {
  return {
    OWNER: buildCredentials('sec04-detail-owner'),
    ADMIN: buildCredentials('sec04-detail-admin'),
    DISPATCHER: buildCredentials('sec04-detail-dispatcher'),
    TECHNICIAN: buildCredentials('sec04-detail-technician'),
  };
}

async function createUser(prisma: PrismaClientLike, branchId: string, role: CustomerDetailSummaryRole, credentials: CustomerDetailSummaryFixture['credentials'][CustomerDetailSummaryRole]) {
  return prisma.user.create({
    data: { branchId, fullName: `SEC04 Detail ${role}`, email: credentials.email, passwordHash: await hashPassword(credentials.password), passwordResetRequired: false, passwordChangedAt: null, passwordResetRequiredAt: null, passwordResetExpiresAt: null, role, isActive: true },
    select: { id: true },
  });
}

export async function createCustomerDetailSummaryFixture(): Promise<CustomerDetailSummaryFixture> {
  const prisma = createPrismaClient<PrismaClientLike>();
  const run = uniqueSuffix();
  const branchId = `sec04-detail-branch-${run}`;
  const foreignBranchId = `sec04-detail-foreign-${run}`;
  const createdJobIds: string[] = [];
  const createdUserIds: string[] = [];
  const credentials = buildRoleCredentials();
  try {
    await prisma.branch.create({ data: { id: branchId, name: `SEC04 Detail Branch ${run}` }, select: { id: true } });
    await prisma.branch.create({ data: { id: foreignBranchId, name: `SEC04 Detail Foreign ${run}` }, select: { id: true } });
    for (const role of ['OWNER', 'ADMIN', 'DISPATCHER', 'TECHNICIAN'] as const) {
      const user = await createUser(prisma, branchId, role, credentials[role]);
      createdUserIds.push(user.id);
    }
    const foreignCustomer = await prisma.customer.create({ data: { branchId: foreignBranchId, fullName: `SEC04 Detail Foreign ${run}`, phone: '0890000000' }, select: { id: true } });
    const customer = await prisma.customer.create({ data: { branchId, fullName: `SEC04 Detail ${run}`, phone: '0810000000', notes: `SEC04 detail notes ${run}` }, select: { id: true } });
    const location = await prisma.serviceLocation.create({ data: { customerId: customer.id, label: `SEC04 Detail Site ${run}`, addressLine1: `SEC04 Address ${run}`, district: 'เมือง', province: 'กรุงเทพมหานคร', postalCode: '10110' }, select: { id: true } });
    const unit = await prisma.airconUnit.create({ data: { customerId: customer.id, serviceLocationId: location.id, brand: 'SEC04', model: 'Detail', serialNumber: `SEC04-${run}`, btu: 12000, notes: 'visible edit unit' }, select: { id: true } });
    for (let index = 0; index < 55; index += 1) {
      const job = await prisma.job.create({ data: { branchId, customerId: customer.id, serviceLocationId: location.id, airconUnitId: unit.id, serviceType: `SEC04 detail job ${index.toString().padStart(2, '0')} ${run}`, scheduledStart: new Date(Date.now() + index * 60000), status: index % 2 === 0 ? 'EN_ROUTE' : 'SCHEDULED' }, select: { id: true } });
      createdJobIds.push(job.id);
    }
    expect(createdJobIds.length).toBe(55);
    return { branchId, customerId: customer.id, foreignCustomerId: foreignCustomer.id, jobId: createdJobIds[54], serviceType: `SEC04 detail job 54 ${run}`, locationId: location.id, unitId: unit.id, createdJobIds, createdUnitIds: [unit.id], createdLocationIds: [location.id], createdCustomerIds: [customer.id, foreignCustomer.id], createdUserIds, foreignBranchId, credentials };
  } finally {
    await prisma.$disconnect();
  }
}

export async function deleteCustomerDetailSummaryFixture(fixture: CustomerDetailSummaryFixture | null) {
  if (!fixture) return;
  const prisma = createPrismaClient<PrismaClientLike>();
  try {
    await prisma.job.deleteMany({ where: { id: { in: fixture.createdJobIds } } });
    await prisma.airconUnit.deleteMany({ where: { id: { in: fixture.createdUnitIds } } });
    await prisma.serviceLocation.deleteMany({ where: { id: { in: fixture.createdLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: fixture.createdCustomerIds } } });
    await prisma.auditLog.deleteMany({ where: { OR: fixture.createdUserIds.map((userId) => ({ userId })) } });
    await prisma.user.deleteMany({ where: { id: { in: fixture.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: [fixture.branchId, fixture.foreignBranchId] } } });
  } finally {
    await prisma.$disconnect();
  }
}
