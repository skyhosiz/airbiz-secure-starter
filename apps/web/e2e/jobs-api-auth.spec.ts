// RTE: Verifies dispatcher jobs API session and role gates from self-contained local/dev fixtures.
// Boundary: API authorization checks only; creates safety-gated E2E data and does not alter production auth or jobs logic.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { expect, test } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { authenticateApiRequest, getApiURL } from './helpers/auth';

test.describe.configure({ mode: 'serial' });

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260507093000_add_mfa_recovery_codes/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/auth/auth.controller.ts',
  'apps/api/src/auth/auth.service.ts',
  'apps/api/src/auth/mfa-login-rate-limit.ts',
  'apps/api/src/auth/mfa-recovery-code-hash.ts',
  'apps/api/src/auth/mfa-recovery-codes.service.ts',
  'apps/web/next.config.mjs',
  'apps/web/app/login/LoginForm.tsx',
  'apps/web/app/settings/security/page.tsx',
  'apps/web/app/settings/security/MfaSetupCard.tsx',
  'apps/web/app/settings/security/MfaRecoveryCodesCard.tsx',
  'apps/web/app/styles.css',
  'apps/web/app/styles/features/security.css',
  'apps/web/e2e/helpers/auth.ts',
  'apps/web/e2e/helpers/test-fixtures.ts',
  'apps/web/e2e/mfa-recovery-codes.spec.ts',
  'apps/web/e2e/mfa-setup-ui.spec.ts',
  'apps/web/e2e/mfa-totp-auth.spec.ts',
  'apps/web/e2e/reset-required-auth.spec.ts',
  'apps/web/e2e/jobs-api-auth.spec.ts',
  'apps/web/e2e/technician-api-auth.spec.ts',
  'apps/web/e2e/technician-route-auth.spec.ts',
  'apps/web/e2e/technician-status.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

type UserRole = 'DISPATCHER' | 'TECHNICIAN';

type LoginCredentials = {
  email: string;
  password: string;
};

type JobListItem = {
  id: string;
  branchId: string;
};

type JobFormOptions = {
  customers: Array<{ id: string; branchId: string }>;
  serviceLocations: Array<{ id: string; customerId: string }>;
  airconUnits: Array<{ id: string; customerId: string; serviceLocationId: string }>;
  technicians: Array<{ id: string; fullName: string }>;
};

type CreatedJob = {
  id: string;
  branchId: string;
  status: string;
};

type BranchFixture = {
  branchId: string;
  jobId: string;
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string;
  technicianId: string;
};

type BranchARelations = {
  customerId: string;
  serviceLocationId: string;
  airconUnitId?: string;
  technicianId?: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchA: BranchFixture | null;
  branchB: BranchFixture | null;
  dispatcherCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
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
        technicianId: string;
        serviceType: string;
        scheduledStart: Date;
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
  residue: 'none',
  branchA: null,
  branchB: null,
  dispatcherCredentials: null,
  technicianCredentials: null,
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

function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[jobs-api-auth] skipped: ${reason}`);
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

function futureScheduledStart(offsetHours = 1) {
  return new Date(Date.now() + offsetHours * 60 * 60 * 1000);
}

function buildCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Jobs-${suffix}-Aa1!`,
  };
}

function skipIfSetupBlocked() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'jobs-api-auth fixture setup blocked');
}

function getFixturesOrSkip() {
  skipIfSetupBlocked();
  expect(setupState.branchA, 'Branch A fixture should be created by spec setup').not.toBeNull();
  expect(setupState.branchB, 'Branch B fixture should be created by spec setup').not.toBeNull();
  expect(setupState.dispatcherCredentials, 'dispatcher credentials should be created by spec setup').not.toBeNull();
  expect(setupState.technicianCredentials, 'technician credentials should be created by spec setup').not.toBeNull();

  return {
    branchA: setupState.branchA as BranchFixture,
    branchB: setupState.branchB as BranchFixture,
    dispatcherCredentials: setupState.dispatcherCredentials as LoginCredentials,
    technicianCredentials: setupState.technicianCredentials as LoginCredentials,
  };
}

async function createBranchFixture(
  prisma: PrismaClientLike,
  branchId: string,
  branchName: string,
  technicianId: string,
  suffix: string,
) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Jobs E2E Customer ${suffix}`,
      phone: `080${randomBytes(4).toString('hex').slice(0, 7)}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Jobs E2E Location ${branchName}`,
      addressLine1: `Jobs E2E Address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const airconUnit = await prisma.airconUnit.create({
    data: {
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      brand: 'E2E',
      model: `Model ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdAirconUnitIds.push(airconUnit.id);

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
  setupState.createdJobIds.push(job.id);

  return {
    branchId,
    jobId: job.id,
    customerId: customer.id,
    serviceLocationId: serviceLocation.id,
    airconUnitId: airconUnit.id,
    technicianId,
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

  return user;
}

async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `branch-a-e2e-${suffix}`;
  const branchBId = `branch-b-e2e-${suffix}`;
  const dispatcherCredentials = buildCredentials('dispatcher-e2e');
  const technicianCredentials = buildCredentials('technician-e2e');
  const branchBTechnicianCredentials = buildCredentials('branch-b-user-e2e');
  const prisma = createPrismaClient();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({
        data: {
          id: branchAId,
          name: `Branch A E2E ${suffix}`,
        },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branchA.id);

      const branchB = await transaction.branch.create({
        data: {
          id: branchBId,
          name: `Branch B E2E ${suffix}`,
        },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branchB.id);

      await createUserFixture(
        transaction,
        branchA.id,
        'DISPATCHER',
        dispatcherCredentials,
        `Jobs E2E Dispatcher ${suffix}`,
      );
      const branchATechnician = await createUserFixture(
        transaction,
        branchA.id,
        'TECHNICIAN',
        technicianCredentials,
        `Jobs E2E Technician ${suffix}`,
      );
      const branchBTechnician = await createUserFixture(
        transaction,
        branchB.id,
        'TECHNICIAN',
        branchBTechnicianCredentials,
        `Jobs E2E Branch B Technician ${suffix}`,
      );

      setupState.branchA = await createBranchFixture(transaction, branchA.id, 'Branch A', branchATechnician.id, suffix);
      setupState.branchB = await createBranchFixture(transaction, branchB.id, 'Branch B', branchBTechnician.id, suffix);
      setupState.dispatcherCredentials = dispatcherCredentials;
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
    console.warn('[jobs-api-auth] cleanup warning: created users could not be deactivated');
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
    setupState.residue = 'none';
  } catch {
    setupState.cleanup = 'incomplete';
    setupState.residue = 'created fixture rows may remain';
    console.warn('[jobs-api-auth] cleanup warning: fixture delete was incomplete; created users will be deactivated');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}

function selectBranchARelations(options: JobFormOptions, branchBFixture: BranchFixture): BranchARelations {
  const customers = options.customers.filter((customer) => customer.id !== branchBFixture.customerId);
  const customerIds = new Set(customers.map((customer) => customer.id));
  const serviceLocations = options.serviceLocations.filter(
    (location) => location.id !== branchBFixture.serviceLocationId && customerIds.has(location.customerId),
  );
  const customer = customers.find((candidate) =>
    serviceLocations.some((location) => location.customerId === candidate.id),
  );

  if (!customer) {
    throw new Error('Branch B jobs regression requires a same-branch customer with a service location');
  }

  const serviceLocation = serviceLocations.find((candidate) => candidate.customerId === customer.id);

  if (!serviceLocation) {
    throw new Error('Branch B jobs regression requires a same-branch service location for the selected customer');
  }

  const airconUnit = options.airconUnits.find(
    (candidate) =>
      candidate.id !== branchBFixture.airconUnitId &&
      candidate.customerId === customer.id &&
      candidate.serviceLocationId === serviceLocation.id,
  );
  const technician = options.technicians.find((candidate) => candidate.id !== branchBFixture.technicianId);

  const relations: BranchARelations = {
    customerId: customer.id,
    serviceLocationId: serviceLocation.id,
  };

  if (airconUnit) {
    relations.airconUnitId = airconUnit.id;
  }

  if (technician) {
    relations.technicianId = technician.id;
  }

  return relations;
}

function expectBranchARelationsDoNotUseBranchB(relations: BranchARelations, branchBFixture: BranchFixture) {
  expect(
    relations.customerId === branchBFixture.customerId,
    'selected Branch A customer must not be Branch B',
  ).toBeFalsy();
  expect(
    relations.serviceLocationId === branchBFixture.serviceLocationId,
    'selected Branch A service location must not be Branch B',
  ).toBeFalsy();

  if (relations.airconUnitId) {
    expect(
      relations.airconUnitId === branchBFixture.airconUnitId,
      'selected Branch A aircon unit must not be Branch B',
    ).toBeFalsy();
  }

  if (relations.technicianId) {
    expect(
      relations.technicianId === branchBFixture.technicianId,
      'selected Branch A technician must not be Branch B',
    ).toBeFalsy();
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

test('jobs API rejects unauthenticated dispatcher reads', async ({ request }) => {
  skipIfSetupBlocked();
  const apiURL = getApiURL();

  const listResponse = await request.get(`${apiURL}/jobs`);
  expect(listResponse.status()).toBe(401);

  const detailResponse = await request.get(`${apiURL}/jobs/not-a-real-job-id`);
  expect(detailResponse.status()).toBe(401);
});

test('jobs API rejects technician dispatcher reads', async ({ request }) => {
  const apiURL = getApiURL();
  const { technicianCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, technicianCredentials);

  const response = await request.get(`${apiURL}/jobs`);
  expect(response.status()).toBe(403);
});

test('jobs API allows dispatcher list and detail reads', async ({ request }) => {
  const apiURL = getApiURL();
  const { branchA, dispatcherCredentials } = getFixturesOrSkip();
  const identity = await authenticateApiRequest(request, dispatcherCredentials);
  expect(identity.branchId).toBe(branchA.branchId);

  const listResponse = await request.get(`${apiURL}/jobs`);
  expect(listResponse.status()).toBe(200);

  const jobs = (await listResponse.json()) as JobListItem[];
  expect(jobs.every((job) => job.branchId === identity.branchId)).toBeTruthy();
  expect(jobs.some((job) => job.id === branchA.jobId), 'GET /jobs should include the spec-created Branch A job').toBeTruthy();

  const detailResponse = await request.get(`${apiURL}/jobs/${branchA.jobId}`);
  expect(detailResponse.status()).toBe(200);
});

test('jobs form options are scoped to the dispatcher session branch', async ({ request }) => {
  const apiURL = getApiURL();
  const { branchA, branchB, dispatcherCredentials } = getFixturesOrSkip();
  const identity = await authenticateApiRequest(request, dispatcherCredentials);
  expect(identity.branchId).toBe(branchA.branchId);

  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.status()).toBe(200);

  const options = (await optionsResponse.json()) as JobFormOptions;
  expect(options.customers.every((customer) => customer.branchId === identity.branchId)).toBeTruthy();
  expect(options.customers.some((customer) => customer.id === branchA.customerId)).toBeTruthy();
  expect(options.customers.some((customer) => customer.id === branchB.customerId)).toBeFalsy();

  const customerIds = new Set(options.customers.map((customer) => customer.id));
  expect(options.serviceLocations.every((location) => customerIds.has(location.customerId))).toBeTruthy();
  expect(options.serviceLocations.some((location) => location.id === branchA.serviceLocationId)).toBeTruthy();
  expect(options.serviceLocations.some((location) => location.id === branchB.serviceLocationId)).toBeFalsy();
  expect(options.airconUnits.every((unit) => customerIds.has(unit.customerId))).toBeTruthy();
  expect(options.airconUnits.some((unit) => unit.id === branchA.airconUnitId)).toBeTruthy();
  expect(options.airconUnits.some((unit) => unit.id === branchB.airconUnitId)).toBeFalsy();
  expect(options.technicians.every((technician) => technician.id && technician.fullName)).toBeTruthy();
  expect(options.technicians.some((technician) => technician.id === branchA.technicianId)).toBeTruthy();
  expect(options.technicians.some((technician) => technician.id === branchB.technicianId)).toBeFalsy();
});

test('jobs API creates jobs under the dispatcher session branch', async ({ request }) => {
  const apiURL = getApiURL();
  const { branchA, branchB, dispatcherCredentials } = getFixturesOrSkip();
  const identity = await authenticateApiRequest(request, dispatcherCredentials);
  expect(identity.branchId).toBe(branchA.branchId);

  const createResponse = await request.post(`${apiURL}/jobs`, {
    data: {
      branchId: branchB.branchId,
      customerId: branchA.customerId,
      serviceLocationId: branchA.serviceLocationId,
      airconUnitId: branchA.airconUnitId,
      technicianId: branchA.technicianId,
      serviceType: `E2E branch scoped job ${Date.now()}`,
      scheduledStart: futureScheduledStart(1).toISOString(),
    },
  });
  expect(createResponse.status()).toBe(201);

  const job = (await createResponse.json()) as CreatedJob;
  expect(job.id).toBeTruthy();
  setupState.createdJobIds.push(job.id);
  expect(job.branchId).toBe(identity.branchId);
});

test('jobs API status updates are scoped to dispatcher branch jobs', async ({ request }) => {
  const apiURL = getApiURL();
  const { branchA, branchB, dispatcherCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, dispatcherCredentials);

  const createResponse = await request.post(`${apiURL}/jobs`, {
    data: {
      branchId: branchB.branchId,
      customerId: branchA.customerId,
      serviceLocationId: branchA.serviceLocationId,
      airconUnitId: branchA.airconUnitId,
      technicianId: branchA.technicianId,
      serviceType: `E2E branch scoped status job ${Date.now()}`,
      scheduledStart: futureScheduledStart(1).toISOString(),
    },
  });
  expect(createResponse.status()).toBe(201);

  const job = (await createResponse.json()) as CreatedJob;
  expect(job.id).toBeTruthy();
  setupState.createdJobIds.push(job.id);

  const updateResponse = await request.patch(`${apiURL}/jobs/${job.id}/status`, {
    data: { status: 'IN_PROGRESS' },
  });
  expect(updateResponse.status()).toBe(200);

  const updatedJob = (await updateResponse.json()) as CreatedJob;
  expect(updatedJob.id).toBe(job.id);
  expect(updatedJob.status).toBe('IN_PROGRESS');
});

test('jobs API enforces Branch A dispatcher scope against explicit Branch B fixture records', async ({ request }) => {
  const apiURL = getApiURL();
  const { branchA, branchB, dispatcherCredentials } = getFixturesOrSkip();
  const identity = await authenticateApiRequest(request, dispatcherCredentials);

  expect(identity.branchId === branchA.branchId, 'authenticated dispatcher must belong to Branch A').toBeTruthy();
  expect(identity.branchId === branchB.branchId, 'authenticated dispatcher must not belong to Branch B').toBeFalsy();

  const listResponse = await request.get(`${apiURL}/jobs`);
  expect(listResponse.status()).toBe(200);
  const jobs = (await listResponse.json()) as JobListItem[];
  expect(Array.isArray(jobs), 'GET /jobs should return an array').toBeTruthy();
  expect(jobs.some((job) => job.id === branchB.jobId), 'GET /jobs must not include the Branch B job').toBeFalsy();

  const detailResponse = await request.get(`${apiURL}/jobs/${branchB.jobId}`);
  expect(detailResponse.status()).toBe(404);

  const outOfScopeStatusResponse = await request.patch(`${apiURL}/jobs/${branchB.jobId}/status`, {
    data: { status: 'IN_PROGRESS' },
  });
  expect(outOfScopeStatusResponse.status()).toBe(404);

  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.status()).toBe(200);
  const options = (await optionsResponse.json()) as JobFormOptions;
  expect(options.customers.some((customer) => customer.id === branchB.customerId), 'form options must exclude Branch B customer').toBeFalsy();
  expect(
    options.serviceLocations.some((location) => location.id === branchB.serviceLocationId),
    'form options must exclude Branch B service location',
  ).toBeFalsy();
  expect(options.airconUnits.some((unit) => unit.id === branchB.airconUnitId), 'form options must exclude Branch B aircon unit').toBeFalsy();
  expect(
    options.technicians.some((technician) => technician.id === branchB.technicianId),
    'form options must exclude Branch B technician',
  ).toBeFalsy();

  const branchARelations = selectBranchARelations(options, branchB);
  expectBranchARelationsDoNotUseBranchB(branchARelations, branchB);

  const legacyBranchIdCreateResponse = await request.post(`${apiURL}/jobs`, {
    data: {
      branchId: branchB.branchId,
      customerId: branchARelations.customerId,
      serviceLocationId: branchARelations.serviceLocationId,
      airconUnitId: branchARelations.airconUnitId,
      technicianId: branchARelations.technicianId,
      serviceType: `E2E cross-branch legacy branchId ${Date.now()}`,
      scheduledStart: futureScheduledStart(1).toISOString(),
    },
  });
  expect(legacyBranchIdCreateResponse.status()).toBe(201);

  const createdJob = (await legacyBranchIdCreateResponse.json()) as CreatedJob;
  expect(createdJob.id, 'created same-branch job should include id').toBeTruthy();
  setupState.createdJobIds.push(createdJob.id);
  expect(createdJob.branchId === branchA.branchId, 'created job must use authenticated Branch A').toBeTruthy();
  expect(createdJob.branchId === branchB.branchId, 'created job must not use legacy Branch B client branchId').toBeFalsy();

  const branchBRelationCreateResponse = await request.post(`${apiURL}/jobs`, {
    data: {
      branchId: branchB.branchId,
      customerId: branchB.customerId,
      serviceLocationId: branchB.serviceLocationId,
      airconUnitId: branchB.airconUnitId,
      technicianId: branchB.technicianId,
      serviceType: `E2E rejected Branch B relation job ${Date.now()}`,
      scheduledStart: futureScheduledStart(1).toISOString(),
    },
  });
  expect(branchBRelationCreateResponse.status()).toBe(400);
});
