// RTE: Creates isolated E2E records through existing guarded APIs so mutation specs do not race on shared seed data.
// Boundary: Playwright test helper only; must not add backend endpoints, bypass validation, or mutate production UI logic.
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expect, test, type APIRequestContext } from '@playwright/test';
import * as argon2 from '../../../api/node_modules/argon2';
import { authenticateApiRequest, getTechnicianAuthCredentials } from './auth';

export const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

type CreatedCustomer = {
  id: string;
  branchId: string;
};

type CreatedServiceLocation = {
  id: string;
};

type CreatedAirconUnit = {
  id: string;
};

type CreatedJob = {
  id: string;
  status: JobStatus;
};

export type IsolatedCustomerFixture = {
  apiURL: string;
  branchId: string;
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string;
};

export type IsolatedTechnicianJobFixture = IsolatedCustomerFixture & {
  technicianId: string;
  jobId: string;
  status: JobStatus;
};

export type SecondaryTechnicianFixture = {
  userId: string;
  branchId: string;
};

type PrismaClientLike = {
  customer: {
    create(args: {
      data: {
        branchId: string;
        fullName: string;
        phone: string;
        notes: string;
      };
      select: { id: true; branchId: true };
    }): Promise<{ id: string; branchId: string }>;
  };
  serviceLocation: {
    create(args: {
      data: {
        customerId: string;
        label: string;
        addressLine1: string;
        district: string;
        province: string;
        postalCode: string;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
  };
  airconUnit: {
    create(args: {
      data: {
        customerId: string;
        serviceLocationId: string;
        brand: string;
        model: string;
        serialNumber: string;
        btu: number;
        notes: string;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
  };
  job: {
    create(args: {
      data: {
        branchId: string;
        customerId: string;
        serviceLocationId: string;
        airconUnitId: string;
        technicianId: string;
        serviceType: string;
        scheduledStart: Date;
      };
      select: { id: true; status: true };
    }): Promise<{ id: string; status: JobStatus }>;
  };
  user: {
    create(args: {
      data: {
        branchId: string;
        fullName: string;
        email: string;
        passwordHash: string;
        passwordResetRequired: boolean;
        passwordChangedAt: null;
        passwordResetRequiredAt: null;
        passwordResetExpiresAt: null;
        role: 'TECHNICIAN';
        isActive: boolean;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: string } }): Promise<unknown>;
  };
  auditLog: {
    deleteMany(args: {
      where: {
        OR: Array<{ userId: string } | { entityId: string }>;
      };
    }): Promise<unknown>;
  };
  $disconnect(): Promise<void>;
};

export function getApiURL() {
  return process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
}

function uniqueSuffix() {
  return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function uniqueRandomSuffix() {
  return `${Date.now()}-${randomBytes(6).toString('hex')}`;
}

function uniqueThaiMobileNumber() {
  return `08${Math.floor(10000000 + Math.random() * 90000000)}`;
}

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function findRepoRoot() {
  let current = process.cwd();

  for (let index = 0; index < 8; index += 1) {
    if (
      existsSync(join(current, '.git')) ||
      (existsSync(join(current, 'pnpm-workspace.yaml')) && existsSync(join(current, 'apps')))
    ) {
      return current;
    }

    const parent = dirname(current);

    if (parent === current) {
      break;
    }

    current = parent;
  }

  return process.cwd();
}

function createPrismaClient(): PrismaClientLike {
  const prismaModulePath = join(findRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const prismaModule = require(prismaModulePath) as { PrismaClient: new () => PrismaClientLike };

  return new prismaModule.PrismaClient();
}

function hasLocalDevDatabaseUrl() {
  const databaseUrl = readEnv('DATABASE_URL');

  if (!databaseUrl) {
    return false;
  }

  const lowerDatabaseUrl = databaseUrl.toLowerCase();

  return (
    lowerDatabaseUrl.includes('localhost') ||
    lowerDatabaseUrl.includes('127.0.0.1') ||
    lowerDatabaseUrl.includes('host.docker.internal') ||
    lowerDatabaseUrl.includes('dev') ||
    lowerDatabaseUrl.includes('test')
  );
}

function getSecondaryTechnicianSafetyBlocker() {
  if (!readEnv('DATABASE_URL')) {
    return 'database-url-missing';
  }

  if (readEnv('NODE_ENV') === 'production') {
    return 'node-env-production';
  }

  if (!hasLocalDevDatabaseUrl()) {
    return 'db-confidence-low';
  }

  return null;
}

async function hashPassword(password: string) {
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  if (!passwordHash.startsWith('$argon2id$')) {
    throw new Error('password hash unavailable');
  }

  return passwordHash;
}

export async function createSecondaryTechnicianFixture(branchId: string): Promise<SecondaryTechnicianFixture> {
  expect(branchId, 'secondary technician fixture requires a primary technician branchId').toBeTruthy();

  const blocker = getSecondaryTechnicianSafetyBlocker();
  if (blocker) {
    test.skip(true, blocker);
    throw new Error(blocker);
  }

  const suffix = uniqueRandomSuffix();
  const prisma = createPrismaClient();

  try {
    const user = await prisma.user.create({
      data: {
        branchId,
        fullName: `E2E Secondary Technician ${suffix}`,
        email: `technician-secondary-e2e-${suffix}@example.com`,
        passwordHash: await hashPassword(`Secondary-${suffix}-Aa1!`),
        passwordResetRequired: false,
        passwordChangedAt: null,
        passwordResetRequiredAt: null,
        passwordResetExpiresAt: null,
        role: 'TECHNICIAN',
        isActive: true,
      },
      select: { id: true },
    });

    return { userId: user.id, branchId };
  } finally {
    await prisma.$disconnect();
  }
}

export async function deleteSecondaryTechnicianFixture(fixture: SecondaryTechnicianFixture | null): Promise<void> {
  if (!fixture) {
    return;
  }

  const prisma = createPrismaClient();

  try {
    await prisma.auditLog.deleteMany({
      where: {
        OR: [{ userId: fixture.userId }, { entityId: fixture.userId }],
      },
    });
    await prisma.user.deleteMany({ where: { id: fixture.userId } });
  } catch {
    console.warn('[test-fixtures] cleanup warning: secondary technician fixture cleanup was incomplete');
  } finally {
    await prisma.$disconnect();
  }
}

export async function createIsolatedCustomerFixture(request: APIRequestContext, branchIdOverride?: string): Promise<IsolatedCustomerFixture> {
  const branchId = branchIdOverride ?? (await authenticateApiRequest(request)).branchId;
  const apiURL = getApiURL();
  const suffix = uniqueRandomSuffix();
  const prisma = createPrismaClient();

  try {
    const customer = await prisma.customer.create({
      data: {
        branchId,
        fullName: `E2E Customer ${suffix}`,
        phone: uniqueThaiMobileNumber(),
        notes: `E2E isolated customer ${suffix}`,
      },
      select: { id: true, branchId: true },
    });
    expect(customer.id, 'created customer should include id').toBeTruthy();

    const serviceLocation = await prisma.serviceLocation.create({
      data: {
        customerId: customer.id,
        label: `E2E Location ${suffix}`,
        addressLine1: `E2E Address ${suffix}`,
        district: 'Bang Rak',
        province: 'Bangkok',
        postalCode: '10500',
      },
      select: { id: true },
    });
    expect(serviceLocation.id, 'created service location should include id').toBeTruthy();

    const airconUnit = await prisma.airconUnit.create({
      data: {
        customerId: customer.id,
        serviceLocationId: serviceLocation.id,
        brand: `E2EBrand${suffix}`,
        model: `E2EModel${suffix}`,
        serialNumber: `E2ESN${suffix}`,
        btu: 12000,
        notes: `E2E isolated unit ${suffix}`,
      },
      select: { id: true },
    });
    expect(airconUnit.id, 'created aircon unit should include id').toBeTruthy();

    return {
      apiURL,
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      airconUnitId: airconUnit.id,
    };
  } finally {
    await prisma.$disconnect();
  }
}

export async function createIsolatedTechnicianJobFixture(
  request: APIRequestContext,
): Promise<IsolatedTechnicianJobFixture> {
  const technicianIdentity = await authenticateApiRequest(request, getTechnicianAuthCredentials());
  expect(technicianIdentity.role, 'technician fixture owner should be authenticated as TECHNICIAN').toBe('TECHNICIAN');

  const customerFixture = await createIsolatedCustomerFixture(request, technicianIdentity.branchId);
  expect(customerFixture.branchId, 'technician job fixture branch should match technician branch').toBe(technicianIdentity.branchId);
  const suffix = uniqueRandomSuffix();
  const technicianId = technicianIdentity.id;

  const prisma = createPrismaClient();

  try {
    const job = await prisma.job.create({
      data: {
        branchId: customerFixture.branchId,
        customerId: customerFixture.customerId,
        serviceLocationId: customerFixture.serviceLocationId,
        airconUnitId: customerFixture.airconUnitId,
        technicianId,
        serviceType: `E2E technician job ${suffix}`,
        scheduledStart: new Date(Date.now() + 60 * 60 * 1000),
      },
      select: { id: true, status: true },
    });
    expect(job.id, 'created job should include id').toBeTruthy();
    expect(JOB_STATUSES.includes(job.status), 'created job should include a known status').toBeTruthy();

    return {
      ...customerFixture,
      technicianId,
      jobId: job.id,
      status: job.status,
    };
  } finally {
    await prisma.$disconnect();
  }
}
