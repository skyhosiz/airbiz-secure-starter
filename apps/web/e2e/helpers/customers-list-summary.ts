// RTE: Creates scoped customers for customer list-summary hardening E2E proof.
// Boundary: test fixtures only; must not bypass production API authorization checks.
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { expect } from '@playwright/test';
import { getRepoRoot } from './safety-gate';
const CUSTOMER_COUNT = 55;
type IdResult = Promise<{ id: string }>;
type PrismaClientLike = {
  branch: {
    create(args: { data: { id: string; name: string }; select: { id: true } }): IdResult;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  customer: {
    create(args: {
      data: { branchId: string; fullName: string; phone: string; notes?: string };
      select: { id: true };
    }): IdResult;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  serviceLocation: {
    create(args: {
      data: { customerId: string; label: string; addressLine1: string; district: string; province: string; postalCode: string };
      select: { id: true };
    }): IdResult;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  $disconnect(): Promise<void>;
};
export type CustomerListSummaryFixture = {
  branchCustomerIds: string[];
  branchServiceLocationIds: string[];
  foreignBranchId: string;
  foreignCustomerId: string;
  hiddenNotes: string;
  hiddenAddress: string;
  searchableCustomerId: string;
  searchableCustomerName: string;
};
function createPrismaClient(): PrismaClientLike {
  const loadModule = createRequire(join(getRepoRoot(), 'apps/api/package.json'));
  const prismaModule = loadModule('@prisma/client') as {
    PrismaClient: new () => PrismaClientLike;
  };
  return new prismaModule.PrismaClient();
}
function suffix() {
  return `${Date.now()}-${randomBytes(4).toString('hex')}`;
}
export async function createCustomerListSummaryFixture(branchId: string): Promise<CustomerListSummaryFixture> {
  const prisma = createPrismaClient();
  const run = suffix();
  const foreignBranchId = `sec04-foreign-${run}`;
  const branchCustomerIds: string[] = [];
  const branchServiceLocationIds: string[] = [];
  const hiddenNotes = `SEC04 hidden notes ${run}`;
  const hiddenAddress = `SEC04 Full Address ${run}`;
  try {
    await prisma.branch.create({ data: { id: foreignBranchId, name: `SEC04 Foreign ${run}` }, select: { id: true } });
    const foreignCustomer = await prisma.customer.create({
      data: { branchId: foreignBranchId, fullName: `SEC04 Foreign Customer ${run}`, phone: '0890000000' },
      select: { id: true },
    });
    for (let index = 0; index < CUSTOMER_COUNT; index += 1) {
      const customer = await prisma.customer.create({
        data: {
          branchId,
          fullName: `SEC04 Customer ${run} ${index.toString().padStart(2, '0')}`,
          phone: `081${(1000000 + index).toString().padStart(7, '0')}`,
          notes: index === 0 ? hiddenNotes : `SEC04 note ${run} ${index}`,
        },
        select: { id: true },
      });
      branchCustomerIds.push(customer.id);
      if (index < 3) {
        const location = await prisma.serviceLocation.create({
          data: { customerId: customer.id, label: `SEC04 Site ${index}`, addressLine1: hiddenAddress, district: 'เมือง', province: 'กรุงเทพมหานคร', postalCode: '10110' },
          select: { id: true },
        });
        branchServiceLocationIds.push(location.id);
      }
    }
    expect(branchCustomerIds.length).toBe(CUSTOMER_COUNT);
    return { branchCustomerIds, branchServiceLocationIds, foreignBranchId, foreignCustomerId: foreignCustomer.id, hiddenNotes, hiddenAddress, searchableCustomerId: branchCustomerIds[54], searchableCustomerName: `SEC04 Customer ${run} 54` };
  } finally {
    await prisma.$disconnect();
  }
}
export async function deleteCustomerListSummaryFixture(fixture: CustomerListSummaryFixture | null) {
  if (!fixture) return;
  const prisma = createPrismaClient();
  try {
    await prisma.serviceLocation.deleteMany({ where: { id: { in: fixture.branchServiceLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: [...fixture.branchCustomerIds, fixture.foreignCustomerId] } } });
    await prisma.branch.deleteMany({ where: { id: { in: [fixture.foreignBranchId] } } });
  } finally {
    await prisma.$disconnect();
  }
}
