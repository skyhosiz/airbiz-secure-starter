// RTE: Verifies invoice reminder dry-run auth, branch scope, and sanitized output.
// Boundary: API proof only; does not call LINE APIs, persist queues, or verify payments.
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { createAuthSession, getApiURL } from './helpers/auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from './helpers/safety-gate';

test.describe.configure({ mode: 'serial' });

const ALLOWED_DIRTY_PATHS = new Set([
  'apps/api/src/app.module.ts',
  'apps/api/src/reminders',
  'apps/api/src/reminders/reminders.controller.ts',
  'apps/api/src/reminders/reminders.service.ts',
  'apps/web/e2e/reminders-api-auth.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

type UserRole = 'OWNER' | 'ADMIN' | 'TECHNICIAN';
type InvoiceStatus = 'ISSUED' | 'PAID' | 'OVERDUE';
type JobStatus = 'SCHEDULED' | 'EN_ROUTE' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

type LoginCredentials = {
  email: string;
  password: string;
};

type ReminderCandidate = {
  invoiceId: string;
  invoiceNumber: string;
  invoiceStatus: InvoiceStatus;
  customerName: string;
  recipientStatus: 'ready' | 'missing_line_user_id';
  recipient: {
    lineUserIdMasked: string | null;
    phoneMasked: string | null;
  };
  messagePreview: string;
};

type InvoiceReminderResponse = {
  type: 'invoice';
  mode: 'dry_run';
  sent: false;
  candidates: ReminderCandidate[];
};

type JobReminderCandidate = {
  jobId: string;
  jobStatus: JobStatus;
  serviceType: string;
  scheduledStart: string;
  serviceLocationLabel: string;
  recipientStatus: 'ready' | 'missing_line_user_id';
  recipient: {
    lineUserIdMasked: string | null;
    phoneMasked: string | null;
  };
  messagePreview: string;
};

type JobReminderResponse = {
  type: 'job';
  mode: 'dry_run';
  sent: false;
  candidates: JobReminderCandidate[];
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  ownerCredentials: LoginCredentials | null;
  adminCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  branchAIssuedInvoiceId: string | null;
  branchAIssuedInvoiceNumber: string | null;
  branchAOverdueInvoiceId: string | null;
  branchAPaidInvoiceId: string | null;
  branchBInvoiceNumber: string | null;
  branchAUpcomingJobId: string | null;
  branchAMissingLineJobId: string | null;
  branchACompletedJobId: string | null;
  branchACancelledJobId: string | null;
  branchAEnRouteJobId: string | null;
  branchAInProgressJobId: string | null;
  branchAPastScheduledJobId: string | null;
  branchBJobServiceType: string | null;
  branchAUpcomingJobServiceType: string | null;
  branchAUpcomingJobLocationLabel: string | null;
  fullLineUserId: string | null;
  fullPhone: string | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};

type PrismaClientLike = {
  branch: {
    create(args: { data: { id: string; name: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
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
        role: UserRole;
        isActive: boolean;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  customer: {
    create(args: {
      data: { branchId: string; fullName: string; phone: string; lineUserId?: string | null };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  serviceLocation: {
    create(args: { data: { customerId: string; label: string; addressLine1: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  job: {
    create(args: {
      data: {
        branchId: string;
        customerId: string;
        serviceLocationId: string;
        serviceType: string;
        scheduledStart: Date;
        status?: JobStatus;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  invoice: {
    create(args: {
      data: {
        jobId: string;
        invoiceNumber: string;
        status: InvoiceStatus;
        subtotal: number;
        taxAmount: number;
        total: number;
        issuedAt: Date;
        dueAt?: Date | null;
        paidAt?: Date | null;
      };
      select: { id: true; invoiceNumber: true };
    }): Promise<{ id: string; invoiceNumber: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown>;
  };
  auditLog: {
    deleteMany(args: {
      where: {
        OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }>;
      };
    }): Promise<unknown>;
  };
  jobPhoto: {
    deleteMany(args: { where: { jobId: { in: string[] } } }): Promise<unknown>;
  };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  ownerCredentials: null,
  adminCredentials: null,
  technicianCredentials: null,
  branchAIssuedInvoiceId: null,
  branchAIssuedInvoiceNumber: null,
  branchAOverdueInvoiceId: null,
  branchAPaidInvoiceId: null,
  branchBInvoiceNumber: null,
  branchAUpcomingJobId: null,
  branchAMissingLineJobId: null,
  branchACompletedJobId: null,
  branchACancelledJobId: null,
  branchAEnRouteJobId: null,
  branchAInProgressJobId: null,
  branchAPastScheduledJobId: null,
  branchBJobServiceType: null,
  branchAUpcomingJobServiceType: null,
  branchAUpcomingJobLocationLabel: null,
  fullLineUserId: null,
  fullPhone: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[reminders-api-auth] skipped: ${reason}`);
}

function createPrismaClient(): PrismaClientLike {
  const prismaModulePath = join(getRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const prismaModule = require(prismaModulePath) as { PrismaClient: new () => PrismaClientLike };

  return new prismaModule.PrismaClient();
}

async function assertFixtureSafetyGate() {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(repoRoot), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    return databaseBlocker;
  }

  if (!(await assertApiReachable(getApiURL()))) {
    return 'api-health-unreachable';
  }

  const webURL = readEnv('PLAYWRIGHT_BASE_URL') || 'http://localhost:3000';
  if (!(await assertWebReachable(webURL))) {
    return 'web-login-unreachable';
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

function uniqueSuffix() {
  return `${Date.now()}-${randomBytes(6).toString('hex')}`;
}

function buildCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `RemindersApi-${suffix}-Aa1!`,
  };
}

function getFixturesOrFail() {
  expect(setupState.blocker, 'fixture setup should not be blocked').toBeNull();
  expect(setupState.ownerCredentials, 'owner credentials should be created by setup').not.toBeNull();
  expect(setupState.adminCredentials, 'admin credentials should be created by setup').not.toBeNull();
  expect(setupState.technicianCredentials, 'technician credentials should be created by setup').not.toBeNull();
  expect(setupState.branchAIssuedInvoiceId, 'issued invoice should be created by setup').not.toBeNull();
  expect(setupState.branchAIssuedInvoiceNumber, 'issued invoice number should be created by setup').not.toBeNull();
  expect(setupState.branchAOverdueInvoiceId, 'overdue invoice should be created by setup').not.toBeNull();
  expect(setupState.branchAPaidInvoiceId, 'paid invoice should be created by setup').not.toBeNull();
  expect(setupState.branchBInvoiceNumber, 'branch B invoice should be created by setup').not.toBeNull();
  expect(setupState.branchAUpcomingJobId, 'upcoming job should be created by setup').not.toBeNull();
  expect(setupState.branchAMissingLineJobId, 'missing-line job should be created by setup').not.toBeNull();
  expect(setupState.branchACompletedJobId, 'completed job should be created by setup').not.toBeNull();
  expect(setupState.branchACancelledJobId, 'cancelled job should be created by setup').not.toBeNull();
  expect(setupState.branchAEnRouteJobId, 'en-route job should be created by setup').not.toBeNull();
  expect(setupState.branchAInProgressJobId, 'in-progress job should be created by setup').not.toBeNull();
  expect(setupState.branchAPastScheduledJobId, 'past scheduled job should be created by setup').not.toBeNull();
  expect(setupState.branchBJobServiceType, 'branch B job service type should be created by setup').not.toBeNull();
  expect(setupState.branchAUpcomingJobServiceType, 'upcoming job service type should be created by setup').not.toBeNull();
  expect(setupState.branchAUpcomingJobLocationLabel, 'upcoming job location should be created by setup').not.toBeNull();
  expect(setupState.fullLineUserId, 'full LINE user id should be created by setup').not.toBeNull();
  expect(setupState.fullPhone, 'full phone should be created by setup').not.toBeNull();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    adminCredentials: setupState.adminCredentials as LoginCredentials,
    technicianCredentials: setupState.technicianCredentials as LoginCredentials,
    branchAIssuedInvoiceId: setupState.branchAIssuedInvoiceId as string,
    branchAIssuedInvoiceNumber: setupState.branchAIssuedInvoiceNumber as string,
    branchAOverdueInvoiceId: setupState.branchAOverdueInvoiceId as string,
    branchAPaidInvoiceId: setupState.branchAPaidInvoiceId as string,
    branchBInvoiceNumber: setupState.branchBInvoiceNumber as string,
    branchAUpcomingJobId: setupState.branchAUpcomingJobId as string,
    branchAMissingLineJobId: setupState.branchAMissingLineJobId as string,
    branchACompletedJobId: setupState.branchACompletedJobId as string,
    branchACancelledJobId: setupState.branchACancelledJobId as string,
    branchAEnRouteJobId: setupState.branchAEnRouteJobId as string,
    branchAInProgressJobId: setupState.branchAInProgressJobId as string,
    branchAPastScheduledJobId: setupState.branchAPastScheduledJobId as string,
    branchBJobServiceType: setupState.branchBJobServiceType as string,
    branchAUpcomingJobServiceType: setupState.branchAUpcomingJobServiceType as string,
    branchAUpcomingJobLocationLabel: setupState.branchAUpcomingJobLocationLabel as string,
    fullLineUserId: setupState.fullLineUserId as string,
    fullPhone: setupState.fullPhone as string,
  };
}

async function createUserFixture(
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
  setupState.createdUserIds.push(user.id);
}

async function createInvoiceFixture(
  prisma: PrismaClientLike,
  branchId: string,
  suffix: string,
  label: string,
  status: InvoiceStatus,
  lineUserId: string | null,
) {
  const phone = label === 'issued' && setupState.fullPhone ? setupState.fullPhone : `089${randomBytes(4).toString('hex').slice(0, 7)}`;
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Reminder Customer ${label} ${suffix}`,
      phone,
      lineUserId,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Reminder Location ${label}`,
      addressLine1: `Reminder Address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Reminder ${label}`,
      scheduledStart: new Date(Date.now() + 60 * 60 * 1000),
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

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
  setupState.createdInvoiceIds.push(invoice.id);

  return invoice;
}

async function createJobReminderFixture(
  prisma: PrismaClientLike,
  branchId: string,
  suffix: string,
  label: string,
  status: JobStatus,
  scheduledStart: Date,
  lineUserId: string | null,
) {
  const phone = label === 'upcoming' && setupState.fullPhone ? setupState.fullPhone : `088${randomBytes(4).toString('hex').slice(0, 7)}`;
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Job Reminder Customer ${label} ${suffix}`,
      phone,
      lineUserId,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const locationLabel = `Job Reminder Location ${label}`;
  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: locationLabel,
      addressLine1: `Job Reminder Address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const serviceType = `Job Reminder Service ${label} ${suffix}`;
  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType,
      scheduledStart,
      status,
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  return { id: job.id, serviceType, locationLabel };
}

async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `reminder-branch-a-${suffix}`;
  const branchBId = `reminder-branch-b-${suffix}`;
  const ownerCredentials = buildCredentials('owner-reminders-api');
  const adminCredentials = buildCredentials('admin-reminders-api');
  const technicianCredentials = buildCredentials('technician-reminders-api');
  const fullLineUserId = `U${randomBytes(16).toString('hex')}`;
  const fullPhone = `089${randomBytes(4).toString('hex').slice(0, 7)}`;
  const prisma = createPrismaClient();

  setupState.fullLineUserId = fullLineUserId;
  setupState.fullPhone = fullPhone;

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({
        data: { id: branchAId, name: `Reminder Branch A ${suffix}` },
        select: { id: true },
      });
      const branchB = await transaction.branch.create({
        data: { id: branchBId, name: `Reminder Branch B ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branchA.id, branchB.id);

      await createUserFixture(transaction, branchA.id, 'OWNER', ownerCredentials, `Reminder Owner ${suffix}`);
      await createUserFixture(transaction, branchA.id, 'ADMIN', adminCredentials, `Reminder Admin ${suffix}`);
      await createUserFixture(transaction, branchA.id, 'TECHNICIAN', technicianCredentials, `Reminder Technician ${suffix}`);

      const issuedInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'issued', 'ISSUED', fullLineUserId);
      const overdueInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'missing-line', 'OVERDUE', null);
      const paidInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'paid', 'PAID', fullLineUserId);
      const branchBInvoice = await createInvoiceFixture(transaction, branchB.id, suffix, 'branch-b', 'ISSUED', fullLineUserId);
      const upcomingJob = await createJobReminderFixture(
        transaction,
        branchA.id,
        suffix,
        'upcoming',
        'SCHEDULED',
        new Date(Date.now() + 2 * 60 * 60 * 1000),
        fullLineUserId,
      );
      const missingLineJob = await createJobReminderFixture(
        transaction,
        branchA.id,
        suffix,
        'missing-line',
        'SCHEDULED',
        new Date(Date.now() + 3 * 60 * 60 * 1000),
        null,
      );
      const completedJob = await createJobReminderFixture(
        transaction,
        branchA.id,
        suffix,
        'completed',
        'COMPLETED',
        new Date(Date.now() + 4 * 60 * 60 * 1000),
        fullLineUserId,
      );
      const cancelledJob = await createJobReminderFixture(
        transaction,
        branchA.id,
        suffix,
        'cancelled',
        'CANCELLED',
        new Date(Date.now() + 5 * 60 * 60 * 1000),
        fullLineUserId,
      );
      const enRouteJob = await createJobReminderFixture(
        transaction,
        branchA.id,
        suffix,
        'en-route',
        'EN_ROUTE',
        new Date(Date.now() + 6 * 60 * 60 * 1000),
        fullLineUserId,
      );
      const inProgressJob = await createJobReminderFixture(
        transaction,
        branchA.id,
        suffix,
        'in-progress',
        'IN_PROGRESS',
        new Date(Date.now() + 7 * 60 * 60 * 1000),
        fullLineUserId,
      );
      const pastScheduledJob = await createJobReminderFixture(
        transaction,
        branchA.id,
        suffix,
        'past',
        'SCHEDULED',
        new Date(Date.now() - 60 * 60 * 1000),
        fullLineUserId,
      );
      const branchBJob = await createJobReminderFixture(
        transaction,
        branchB.id,
        suffix,
        'branch-b',
        'SCHEDULED',
        new Date(Date.now() + 2 * 60 * 60 * 1000),
        fullLineUserId,
      );

      setupState.branchAIssuedInvoiceId = issuedInvoice.id;
      setupState.branchAIssuedInvoiceNumber = issuedInvoice.invoiceNumber;
      setupState.branchAOverdueInvoiceId = overdueInvoice.id;
      setupState.branchAPaidInvoiceId = paidInvoice.id;
      setupState.branchBInvoiceNumber = branchBInvoice.invoiceNumber;
      setupState.branchAUpcomingJobId = upcomingJob.id;
      setupState.branchAMissingLineJobId = missingLineJob.id;
      setupState.branchACompletedJobId = completedJob.id;
      setupState.branchACancelledJobId = cancelledJob.id;
      setupState.branchAEnRouteJobId = enRouteJob.id;
      setupState.branchAInProgressJobId = inProgressJob.id;
      setupState.branchAPastScheduledJobId = pastScheduledJob.id;
      setupState.branchBJobServiceType = branchBJob.serviceType;
      setupState.branchAUpcomingJobServiceType = upcomingJob.serviceType;
      setupState.branchAUpcomingJobLocationLabel = upcomingJob.locationLabel;
      setupState.ownerCredentials = ownerCredentials;
      setupState.adminCredentials = adminCredentials;
      setupState.technicianCredentials = technicianCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function deactivateCreatedUsers() {
  if (setupState.createdUserIds.length === 0) {
    return;
  }

  const prisma = createPrismaClient();

  try {
    await prisma.user.updateMany({
      where: { id: { in: setupState.createdUserIds } },
      data: { isActive: false },
    });
  } catch {
    console.warn('[reminders-api-auth] cleanup warning: created users could not be deactivated');
  } finally {
    await prisma.$disconnect();
  }
}

async function teardownSelfContainedFixtures() {
  const prisma = createPrismaClient();

  try {
    const createdEntityIds = [
      ...setupState.createdBranchIds,
      ...setupState.createdUserIds,
      ...setupState.createdCustomerIds,
      ...setupState.createdServiceLocationIds,
      ...setupState.createdJobIds,
      ...setupState.createdInvoiceIds,
    ];

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: setupState.createdUserIds } },
          { entityId: { in: createdEntityIds } },
        ],
      },
    });
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: setupState.createdJobIds } } });
    await prisma.payment.deleteMany({ where: { invoiceId: { in: setupState.createdInvoiceIds } } });
    await prisma.invoice.deleteMany({ where: { id: { in: setupState.createdInvoiceIds } } });
    await prisma.job.deleteMany({ where: { id: { in: setupState.createdJobIds } } });
    await prisma.serviceLocation.deleteMany({ where: { id: { in: setupState.createdServiceLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: setupState.createdCustomerIds } } });
    await prisma.user.deleteMany({ where: { id: { in: setupState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: setupState.createdBranchIds } } });

    setupState.cleanup = 'completed';
    setupState.residue = 'none';
  } catch {
    setupState.cleanup = 'incomplete';
    setupState.residue = 'created fixture rows may remain';
    console.warn('[reminders-api-auth] cleanup warning: fixture delete was incomplete; created users will be deactivated');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}

test.beforeAll(async () => {
  const safetyBlocker = await assertFixtureSafetyGate();

  if (safetyBlocker) {
    setSetupBlocker(safetyBlocker);
    return;
  }

  try {
    await createSelfContainedFixtures();
  } catch {
    setSetupBlocker('fixture-setup-failed');
  }
});

test.afterAll(async () => {
  if (setupState.createdBranchIds.length === 0 && setupState.createdUserIds.length === 0) {
    setupState.cleanup = 'not-needed';
    return;
  }

  await teardownSelfContainedFixtures();
});

test('reminder dry-run rejects unauthenticated and technician requests', async ({ request }) => {
  const { technicianCredentials } = getFixturesOrFail();
  const apiURL = getApiURL();

  const unauthenticatedResponse = await request.get(`${apiURL}/reminders/dry-run?type=invoice`);
  expect(unauthenticatedResponse.status()).toBe(401);
  const unauthenticatedJobResponse = await request.get(`${apiURL}/reminders/dry-run?type=job`);
  expect(unauthenticatedJobResponse.status()).toBe(401);

  await createAuthSession(request, technicianCredentials);
  const technicianResponse = await request.get(`${apiURL}/reminders/dry-run?type=invoice`);
  expect(technicianResponse.status()).toBe(403);
  const technicianJobResponse = await request.get(`${apiURL}/reminders/dry-run?type=job`);
  expect(technicianJobResponse.status()).toBe(403);
});

test('owner can dry-run invoice reminders with branch scope and sanitized recipients', async ({ request }) => {
  const {
    ownerCredentials,
    branchAIssuedInvoiceId,
    branchAIssuedInvoiceNumber,
    branchAOverdueInvoiceId,
    branchAPaidInvoiceId,
    branchBInvoiceNumber,
    fullLineUserId,
    fullPhone,
  } = getFixturesOrFail();
  const apiURL = getApiURL();

  await createAuthSession(request, ownerCredentials);
  const response = await request.get(`${apiURL}/reminders/dry-run?type=invoice`);
  expect(response.status()).toBe(200);

  const body = (await response.json()) as InvoiceReminderResponse;
  const serializedBody = JSON.stringify(body);
  const candidateIds = body.candidates.map((candidate) => candidate.invoiceId);
  const issuedCandidate = body.candidates.find((candidate) => candidate.invoiceId === branchAIssuedInvoiceId);
  const missingLineCandidate = body.candidates.find((candidate) => candidate.invoiceId === branchAOverdueInvoiceId);

  expect(body.type).toBe('invoice');
  expect(body.mode).toBe('dry_run');
  expect(body.sent).toBe(false);
  expect(candidateIds).toContain(branchAIssuedInvoiceId);
  expect(candidateIds).toContain(branchAOverdueInvoiceId);
  expect(candidateIds).not.toContain(branchAPaidInvoiceId);
  expect(serializedBody).not.toContain(branchBInvoiceNumber);
  expect(serializedBody).not.toContain(fullLineUserId);
  expect(serializedBody).not.toContain(fullPhone);
  expect(serializedBody).not.toContain('LINE_CHANNEL_ACCESS_TOKEN');
  expect(serializedBody).not.toContain('LINE_CHANNEL_SECRET');
  expect(serializedBody).not.toContain('token');

  expect(issuedCandidate).toBeTruthy();
  expect(issuedCandidate?.invoiceNumber).toBe(branchAIssuedInvoiceNumber);
  expect(issuedCandidate?.recipientStatus).toBe('ready');
  expect(issuedCandidate?.recipient.lineUserIdMasked).toMatch(/^U[a-f0-9]{3}\.\.\.[a-f0-9]{4}$/);
  expect(issuedCandidate?.messagePreview).toContain(`แจ้งเตือนใบแจ้งหนี้ ${branchAIssuedInvoiceNumber}`);
  expect(issuedCandidate?.messagePreview).toContain('ยอดชำระ 1,070.00 บาท');
  expect(issuedCandidate?.messagePreview).toContain('ชำระผ่าน PromptPay/โอนธนาคาร แล้วส่งสลิปให้ทีมงานตรวจสอบ');
  expect(issuedCandidate?.messagePreview).toContain('ระบบจะเปลี่ยนสถานะหลัง staff ยืนยันกับรายการเงินจริงเท่านั้น');

  expect(missingLineCandidate).toBeTruthy();
  expect(missingLineCandidate?.recipientStatus).toBe('missing_line_user_id');
  expect(missingLineCandidate?.recipient.lineUserIdMasked).toBeNull();
  expect(missingLineCandidate?.messagePreview).toContain('กำหนดชำระ: ยังไม่ได้ระบุ');
});

test('owner can dry-run job reminders with branch scope and sanitized recipients', async ({ request }) => {
  const {
    ownerCredentials,
    branchAUpcomingJobId,
    branchAMissingLineJobId,
    branchACompletedJobId,
    branchACancelledJobId,
    branchAEnRouteJobId,
    branchAInProgressJobId,
    branchAPastScheduledJobId,
    branchBJobServiceType,
    branchAUpcomingJobServiceType,
    branchAUpcomingJobLocationLabel,
    fullLineUserId,
    fullPhone,
  } = getFixturesOrFail();
  const apiURL = getApiURL();

  await createAuthSession(request, ownerCredentials);
  const response = await request.get(`${apiURL}/reminders/dry-run?type=job`);
  expect(response.status()).toBe(200);

  const body = (await response.json()) as JobReminderResponse;
  const serializedBody = JSON.stringify(body);
  const candidateIds = body.candidates.map((candidate) => candidate.jobId);
  const upcomingCandidate = body.candidates.find((candidate) => candidate.jobId === branchAUpcomingJobId);
  const missingLineCandidate = body.candidates.find((candidate) => candidate.jobId === branchAMissingLineJobId);

  expect(body.type).toBe('job');
  expect(body.mode).toBe('dry_run');
  expect(body.sent).toBe(false);
  expect(candidateIds).toContain(branchAUpcomingJobId);
  expect(candidateIds).toContain(branchAMissingLineJobId);
  expect(candidateIds).not.toContain(branchACompletedJobId);
  expect(candidateIds).not.toContain(branchACancelledJobId);
  expect(candidateIds).not.toContain(branchAEnRouteJobId);
  expect(candidateIds).not.toContain(branchAInProgressJobId);
  expect(candidateIds).not.toContain(branchAPastScheduledJobId);
  expect(serializedBody).not.toContain(branchBJobServiceType);
  expect(serializedBody).not.toContain(fullLineUserId);
  expect(serializedBody).not.toContain(fullPhone);
  expect(serializedBody).not.toContain('LINE_CHANNEL_ACCESS_TOKEN');
  expect(serializedBody).not.toContain('LINE_CHANNEL_SECRET');
  expect(serializedBody).not.toContain('token');

  expect(upcomingCandidate).toBeTruthy();
  expect(upcomingCandidate?.jobStatus).toBe('SCHEDULED');
  expect(upcomingCandidate?.serviceType).toBe(branchAUpcomingJobServiceType);
  expect(upcomingCandidate?.serviceLocationLabel).toBe(branchAUpcomingJobLocationLabel);
  expect(upcomingCandidate?.recipientStatus).toBe('ready');
  expect(upcomingCandidate?.recipient.lineUserIdMasked).toMatch(/^U[a-f0-9]{3}\.\.\.[a-f0-9]{4}$/);
  expect(upcomingCandidate?.messagePreview).toContain('แจ้งเตือนนัดหมายบริการแอร์');
  expect(upcomingCandidate?.messagePreview).toContain(`บริการ: ${branchAUpcomingJobServiceType}`);
  expect(upcomingCandidate?.messagePreview).toContain('วันเวลา:');
  expect(upcomingCandidate?.messagePreview).toContain(`สถานที่: ${branchAUpcomingJobLocationLabel}`);
  expect(upcomingCandidate?.messagePreview).toContain('หากต้องการเปลี่ยนเวลานัด กรุณาติดต่อทีมงาน');

  expect(missingLineCandidate).toBeTruthy();
  expect(missingLineCandidate?.recipientStatus).toBe('missing_line_user_id');
  expect(missingLineCandidate?.recipient.lineUserIdMasked).toBeNull();
});

test('admin can dry-run invoice reminders', async ({ request }) => {
  const { adminCredentials, branchAIssuedInvoiceId, branchAUpcomingJobId } = getFixturesOrFail();
  const apiURL = getApiURL();

  await createAuthSession(request, adminCredentials);
  const response = await request.get(`${apiURL}/reminders/dry-run?type=invoice`);
  expect(response.status()).toBe(200);

  const body = (await response.json()) as InvoiceReminderResponse;
  expect(body.sent).toBe(false);
  expect(body.candidates.some((candidate) => candidate.invoiceId === branchAIssuedInvoiceId)).toBeTruthy();

  const jobResponse = await request.get(`${apiURL}/reminders/dry-run?type=job`);
  expect(jobResponse.status()).toBe(200);

  const jobBody = (await jobResponse.json()) as JobReminderResponse;
  expect(jobBody.sent).toBe(false);
  expect(jobBody.candidates.some((candidate) => candidate.jobId === branchAUpcomingJobId)).toBeTruthy();
});
