// RTE: Verifies the service jobs summary report through self-contained local/dev fixtures.
// Boundary: focused report API/UI coverage only; must not rely on seed credentials or mutate production-like databases.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { expect, test } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { authenticateApiRequest, authenticateBrowserContext, getApiURL } from './helpers/auth';

test.describe.configure({ mode: 'serial' });

const ALLOWED_DIRTY_PATHS = new Set([
  'apps/api/src/app.module.ts',
  'apps/api/src/reports',
  'apps/api/src/reports/reports.controller.ts',
  'apps/api/src/reports/reports.service.ts',
  'apps/web/app/reports',
  'apps/web/app/reports/service-jobs-summary/page.tsx',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/reports-service-jobs-summary.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

type UserRole = 'DISPATCHER' | 'TECHNICIAN';
type JobStatus = 'SCHEDULED' | 'EN_ROUTE' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

type LoginCredentials = {
  email: string;
  password: string;
};

type BranchFixture = {
  branchId: string;
  dispatcherCredentials: LoginCredentials;
  technicianCredentials: LoginCredentials;
  scheduledJobId: string;
  completedJobId: string;
  cancelledJobId: string;
  branchBJobId: string;
};

type ServiceJobsSummary = {
  range: { from: string; to: string };
  totalJobs: number;
  byStatus: Record<JobStatus, number>;
  assignedJobs: number;
  unassignedJobs: number;
  completedJobs: number;
  cancelledJobs: number;
  upcomingJobs: number;
};

type ServiceJobDrilldownRow = {
  id: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  status: JobStatus;
  serviceType: string;
  customer: { fullName: string };
  technician: { fullName: string } | null;
  serviceLocation: { label: string };
  airconUnit: {
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    btu: number | null;
  } | null;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  fixture: BranchFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdAirconUnitIds: string[];
  createdJobIds: string[];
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
      data: { branchId: string; fullName: string; phone: string };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  serviceLocation: {
    create(args: {
      data: { customerId: string; label: string; addressLine1: string };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  airconUnit: {
    create(args: {
      data: {
        customerId: string;
        serviceLocationId: string;
        brand: string;
        model: string;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  job: {
    create(args: {
      data: {
        branchId: string;
        customerId: string;
        serviceLocationId: string;
        airconUnitId: string;
        technicianId?: string;
        serviceType: string;
        scheduledStart: Date;
        status: JobStatus;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  jobPhoto: {
    deleteMany(args: { where: { jobId: { in: string[] } } }): Promise<unknown>;
  };
  invoice: {
    findMany(args: { where: { jobId: { in: string[] } }; select: { id: true } }): Promise<Array<{ id: string }>>;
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
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  fixture: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdAirconUnitIds: [],
  createdJobIds: [],
};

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

function normalizeGitStatusPath(pathValue: string) {
  return pathValue.replace(/\\/g, '/').replace(/^"\s*/, '').replace(/"\s*$/, '');
}

function parseGitStatusPath(line: string) {
  const renamedPath = line.includes(' -> ') ? line.split(' -> ').at(-1) ?? line : line;

  if (renamedPath.length >= 4 && renamedPath[2] === ' ') {
    return renamedPath.slice(3);
  }

  return renamedPath.slice(2).trimStart();
}

function isIgnoredGeneratedPath(pathValue: string) {
  return (
    pathValue === 'apps/api/tsconfig.tsbuildinfo' ||
    pathValue === 'apps/web/tsconfig.tsbuildinfo' ||
    pathValue === 'apps/web/test-results/.last-run.json' ||
    pathValue.startsWith('apps/web/test-results/')
  );
}

function getGitStatusPaths() {
  const repoRoot = findRepoRoot();

  let output = '';
  try {
    output = execFileSync('git', ['status', '--short'], {
      cwd: repoRoot,
      encoding: 'utf8',
    }).trimEnd();
  } catch {
    return ['git-status-unavailable'];
  }

  if (!output.trim()) {
    return [];
  }

  return output
    .split(/\r?\n/)
    .map((line) => {
      const rawPath = normalizeGitStatusPath(parseGitStatusPath(line));
      const repoRelativePath = normalizeGitStatusPath(relative(repoRoot, join(repoRoot, rawPath)));

      return repoRelativePath && !repoRelativePath.startsWith('..') ? repoRelativePath : rawPath;
    })
    .filter(Boolean);
}

function getDisallowedGitStatusPaths() {
  return getGitStatusPaths().filter(
    (pathValue) => !ALLOWED_DIRTY_PATHS.has(pathValue) && !isIgnoredGeneratedPath(pathValue),
  );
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

async function endpointReachable(url: string) {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false;
  }
}

async function assertFixtureSafetyGate() {
  const disallowedPaths = getDisallowedGitStatusPaths();

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  if (!readEnv('DATABASE_URL')) {
    return 'database-url-missing';
  }

  if (readEnv('NODE_ENV') === 'production') {
    return 'node-env-production';
  }

  if (!hasLocalDevDatabaseUrl()) {
    return 'db-confidence-low';
  }

  if (!(await endpointReachable(`${getApiURL()}/health`))) {
    return 'api-health-unreachable';
  }

  const webURL = readEnv('PLAYWRIGHT_BASE_URL') || 'http://localhost:3000';
  if (!(await endpointReachable(`${webURL}/login`))) {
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
    password: `Reports-${suffix}-Aa1!`,
  };
}

function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[reports-service-jobs-summary] skipped: ${reason}`);
}

function skipIfSetupBlocked() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'reports fixture setup blocked');
}

function getFixtureOrSkip() {
  skipIfSetupBlocked();
  expect(setupState.fixture, 'report fixture should be created by spec setup').not.toBeNull();
  return setupState.fixture as BranchFixture;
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

  return user;
}

async function createJobRelations(prisma: PrismaClientLike, branchId: string, suffix: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Reports E2E Customer ${suffix}`,
      phone: `081${randomBytes(4).toString('hex').slice(0, 7)}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Reports E2E Location ${suffix}`,
      addressLine1: `Reports E2E Address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const airconUnit = await prisma.airconUnit.create({
    data: {
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      brand: 'E2E',
      model: `Reports ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdAirconUnitIds.push(airconUnit.id);

  return { customerId: customer.id, serviceLocationId: serviceLocation.id, airconUnitId: airconUnit.id };
}

async function createReportJob(
  prisma: PrismaClientLike,
  input: {
    branchId: string;
    technicianId?: string;
    status: JobStatus;
    scheduledStart: string;
    suffix: string;
  },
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
  setupState.createdJobIds.push(job.id);

  return job.id;
}

async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `reports-branch-a-${suffix}`;
  const branchBId = `reports-branch-b-${suffix}`;
  const dispatcherCredentials = buildCredentials('reports-dispatcher-e2e');
  const technicianCredentials = buildCredentials('reports-technician-e2e');
  const branchBTechnicianCredentials = buildCredentials('reports-branch-b-technician-e2e');
  const prisma = createPrismaClient();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({
        data: { id: branchAId, name: `Reports Branch A ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branchA.id);

      const branchB = await transaction.branch.create({
        data: { id: branchBId, name: `Reports Branch B ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branchB.id);

      await createUserFixture(
        transaction,
        branchA.id,
        'DISPATCHER',
        dispatcherCredentials,
        `Reports E2E Dispatcher ${suffix}`,
      );
      const branchATechnician = await createUserFixture(
        transaction,
        branchA.id,
        'TECHNICIAN',
        technicianCredentials,
        `Reports E2E Technician ${suffix}`,
      );
      const branchBTechnician = await createUserFixture(
        transaction,
        branchB.id,
        'TECHNICIAN',
        branchBTechnicianCredentials,
        `Reports E2E Branch B Technician ${suffix}`,
      );

      const scheduledJobId = await createReportJob(transaction, {
        branchId: branchA.id,
        technicianId: branchATechnician.id,
        status: 'SCHEDULED',
        scheduledStart: '2030-01-10',
        suffix,
      });
      const completedJobId = await createReportJob(transaction, {
        branchId: branchA.id,
        technicianId: branchATechnician.id,
        status: 'COMPLETED',
        scheduledStart: '2030-01-11',
        suffix,
      });
      const cancelledJobId = await createReportJob(transaction, {
        branchId: branchA.id,
        status: 'CANCELLED',
        scheduledStart: '2030-01-12',
        suffix,
      });
      const branchBJobId = await createReportJob(transaction, {
        branchId: branchB.id,
        technicianId: branchBTechnician.id,
        status: 'SCHEDULED',
        scheduledStart: '2030-01-10',
        suffix,
      });

      setupState.fixture = {
        branchId: branchA.id,
        dispatcherCredentials,
        technicianCredentials,
        scheduledJobId,
        completedJobId,
        cancelledJobId,
        branchBJobId,
      };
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
    console.warn('[reports-service-jobs-summary] cleanup warning: created users could not be deactivated');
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
      ...setupState.createdAirconUnitIds,
      ...setupState.createdJobIds,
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

    const invoices = await prisma.invoice.findMany({
      where: { jobId: { in: setupState.createdJobIds } },
      select: { id: true },
    });
    const invoiceIds = invoices.map((invoice) => invoice.id);

    await prisma.payment.deleteMany({ where: { invoiceId: { in: invoiceIds } } });
    await prisma.invoice.deleteMany({ where: { id: { in: invoiceIds } } });
    await prisma.job.deleteMany({ where: { id: { in: setupState.createdJobIds } } });
    await prisma.airconUnit.deleteMany({ where: { id: { in: setupState.createdAirconUnitIds } } });
    await prisma.serviceLocation.deleteMany({ where: { id: { in: setupState.createdServiceLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: setupState.createdCustomerIds } } });
    await prisma.user.deleteMany({ where: { id: { in: setupState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: setupState.createdBranchIds } } });

    setupState.cleanup = 'completed';
  } catch {
    setupState.cleanup = 'incomplete';
    console.warn('[reports-service-jobs-summary] cleanup warning: fixture delete was incomplete');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}

function expectBaseSummary(summary: ServiceJobsSummary) {
  expect(summary.range).toEqual({ from: '2030-01-10', to: '2030-01-12' });
  expect(summary.totalJobs).toBe(3);
  expect(summary.byStatus.SCHEDULED).toBe(1);
  expect(summary.byStatus.EN_ROUTE).toBe(0);
  expect(summary.byStatus.IN_PROGRESS).toBe(0);
  expect(summary.byStatus.COMPLETED).toBe(1);
  expect(summary.byStatus.CANCELLED).toBe(1);
  expect(summary.assignedJobs).toBe(2);
  expect(summary.unassignedJobs).toBe(1);
  expect(summary.completedJobs).toBe(1);
  expect(summary.cancelledJobs).toBe(1);
  expect(summary.upcomingJobs).toBe(1);
}

function shortJobReference(id: string) {
  return id.slice(-8);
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

test('service jobs summary API rejects unauthenticated requests', async ({ request }) => {
  skipIfSetupBlocked();
  const apiURL = getApiURL();
  const response = await request.get(`${apiURL}/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12`);

  expect(response.status()).toBe(401);

  const drilldownResponse = await request.get(
    `${apiURL}/reports/service-jobs-summary/jobs?from=2030-01-10&to=2030-01-12`,
  );
  expect(drilldownResponse.status()).toBe(401);
});

test('service jobs summary API rejects technician requests', async ({ request }) => {
  const apiURL = getApiURL();
  const fixture = getFixtureOrSkip();
  await authenticateApiRequest(request, fixture.technicianCredentials);

  const response = await request.get(`${apiURL}/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12`);
  expect(response.status()).toBe(403);

  const drilldownResponse = await request.get(
    `${apiURL}/reports/service-jobs-summary/jobs?from=2030-01-10&to=2030-01-12`,
  );
  expect(drilldownResponse.status()).toBe(403);
});

test('service jobs summary API returns branch-scoped dispatcher counts', async ({ request }) => {
  const apiURL = getApiURL();
  const fixture = getFixtureOrSkip();
  const identity = await authenticateApiRequest(request, fixture.dispatcherCredentials);
  expect(identity.branchId).toBe(fixture.branchId);

  const response = await request.get(`${apiURL}/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12`);
  expect(response.status()).toBe(200);

  const summary = (await response.json()) as ServiceJobsSummary;
  expectBaseSummary(summary);
  expect(summary.totalJobs, 'Branch B fixture job must not be counted in Branch A report').not.toBe(4);
  expect(fixture.branchBJobId, 'Branch B fixture exists for branch-scope regression').toBeTruthy();

  const drilldownResponse = await request.get(
    `${apiURL}/reports/service-jobs-summary/jobs?from=2030-01-10&to=2030-01-12`,
  );
  expect(drilldownResponse.status()).toBe(200);
  const rows = (await drilldownResponse.json()) as ServiceJobDrilldownRow[];
  expect(rows).toHaveLength(3);
  expect(rows.map((row) => row.id)).toEqual([fixture.scheduledJobId, fixture.completedJobId, fixture.cancelledJobId]);
  expect(rows.some((row) => row.id === fixture.branchBJobId), 'Branch B job must not appear in drilldown').toBeFalsy();
  expect(rows.every((row) => row.customer.fullName && row.serviceLocation.label && row.serviceType)).toBeTruthy();
  expect(rows.some((row) => row.technician === null), 'drilldown should include unassigned display state').toBeTruthy();
});

test('service jobs summary API applies status and date range filters', async ({ request }) => {
  const apiURL = getApiURL();
  const fixture = getFixtureOrSkip();
  await authenticateApiRequest(request, fixture.dispatcherCredentials);

  const statusResponse = await request.get(
    `${apiURL}/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12&status=SCHEDULED`,
  );
  expect(statusResponse.status()).toBe(200);
  const statusSummary = (await statusResponse.json()) as ServiceJobsSummary;
  expect(statusSummary.totalJobs).toBe(1);
  expect(statusSummary.byStatus.SCHEDULED).toBe(1);
  expect(statusSummary.byStatus.COMPLETED).toBe(0);
  expect(statusSummary.byStatus.CANCELLED).toBe(0);

  const statusDrilldownResponse = await request.get(
    `${apiURL}/reports/service-jobs-summary/jobs?from=2030-01-10&to=2030-01-12&status=SCHEDULED`,
  );
  expect(statusDrilldownResponse.status()).toBe(200);
  const statusRows = (await statusDrilldownResponse.json()) as ServiceJobDrilldownRow[];
  expect(statusRows.map((row) => row.id)).toEqual([fixture.scheduledJobId]);
  expect(statusRows.every((row) => row.status === 'SCHEDULED')).toBeTruthy();

  const dateResponse = await request.get(`${apiURL}/reports/service-jobs-summary?from=2030-01-11&to=2030-01-11`);
  expect(dateResponse.status()).toBe(200);
  const dateSummary = (await dateResponse.json()) as ServiceJobsSummary;
  expect(dateSummary.range).toEqual({ from: '2030-01-11', to: '2030-01-11' });
  expect(dateSummary.totalJobs).toBe(1);
  expect(dateSummary.byStatus.COMPLETED).toBe(1);
  expect(dateSummary.byStatus.SCHEDULED).toBe(0);
  expect(dateSummary.byStatus.CANCELLED).toBe(0);

  const dateDrilldownResponse = await request.get(
    `${apiURL}/reports/service-jobs-summary/jobs?from=2030-01-11&to=2030-01-11`,
  );
  expect(dateDrilldownResponse.status()).toBe(200);
  const dateRows = (await dateDrilldownResponse.json()) as ServiceJobDrilldownRow[];
  expect(dateRows.map((row) => row.id)).toEqual([fixture.completedJobId]);
  expect(dateRows.every((row) => row.scheduledStart.startsWith('2030-01-11'))).toBeTruthy();
});

test('dispatcher UI renders service jobs summary cards', async ({ context, page, request }) => {
  const apiURL = getApiURL();
  const fixture = getFixtureOrSkip();
  await authenticateBrowserContext(request, context, fixture.dispatcherCredentials);

  const response = await request.get(`${apiURL}/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12`);
  expect(response.status()).toBe(200);
  const summary = (await response.json()) as ServiceJobsSummary;
  expectBaseSummary(summary);

  await page.goto('/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12');

  await expect(page.getByRole('heading', { name: 'Service Jobs Summary' })).toBeVisible();
  await expect(page.getByText(`Branch scope: ${fixture.branchId}`)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Service job drilldown' })).toBeVisible();

  for (const metric of [
    { title: 'งานทั้งหมด', value: summary.totalJobs },
    { title: 'SCHEDULED', value: summary.byStatus.SCHEDULED },
    { title: 'COMPLETED', value: summary.byStatus.COMPLETED },
    { title: 'CANCELLED', value: summary.byStatus.CANCELLED },
    { title: 'ยังไม่ระบุช่าง', value: summary.unassignedJobs },
  ]) {
    const metricCard = page.locator('.summary-grid .summary-card').filter({ hasText: metric.title });
    await expect(metricCard).toBeVisible();
    await expect(metricCard.locator('.summary-card__value')).toHaveText(metric.value.toString());
  }

  await expect(page.getByText(shortJobReference(fixture.scheduledJobId))).toBeVisible();
  await expect(page.getByText(shortJobReference(fixture.completedJobId))).toBeVisible();
  await expect(page.getByText(shortJobReference(fixture.cancelledJobId))).toBeVisible();
  await expect(page.getByText(shortJobReference(fixture.branchBJobId))).toHaveCount(0);
  await expect(page.getByText('Unassigned')).toBeVisible();
});

test('technician UI receives report access denied state', async ({ context, page, request }) => {
  const fixture = getFixtureOrSkip();
  await authenticateBrowserContext(request, context, fixture.technicianCredentials);

  await page.goto('/reports/service-jobs-summary?from=2030-01-10&to=2030-01-12');

  await expect(page.getByRole('heading', { name: 'Service Jobs Summary' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงรายงาน' })).toBeVisible();
});
