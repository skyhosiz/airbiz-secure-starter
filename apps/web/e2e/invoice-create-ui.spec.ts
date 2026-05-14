// RTE: Verifies owner/admin invoice creation from job detail using focused local/dev fixtures.
// Boundary: UI proof only; does not test QR rendering, uploads, bank integrations, OCR, or tax invoice behavior.
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { expect, test, type APIRequestContext, type BrowserContext } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { addAuthSessionToBrowserContext, createAuthSession, getApiURL } from './helpers/auth';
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
  'apps/api/src/main.ts',
  'apps/web/app/jobs/[id]/page.tsx',
  'apps/web/app/invoices/CreateInvoiceFromJobForm.tsx',
  'apps/web/app/invoices/create-invoice-api.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary',
  'apps/web/e2e/invoice-create-ui.spec.ts',
  'apps/web/e2e/reports-service-jobs-summary.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

type UserRole = 'OWNER' | 'DISPATCHER';

type LoginCredentials = {
  email: string;
  password: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  ownerCredentials: LoginCredentials | null;
  dispatcherCredentials: LoginCredentials | null;
  createJobId: string | null;
  existingInvoiceJobId: string | null;
  existingInvoiceId: string | null;
  existingInvoiceNumber: string | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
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
    create(args: { data: { branchId: string; fullName: string; phone: string }; select: { id: true } }): Promise<{ id: string }>;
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
        status: 'ISSUED';
        subtotal: number;
        taxAmount: number;
        total: number;
        issuedAt: Date;
      };
      select: { id: true; invoiceNumber: true };
    }): Promise<{ id: string; invoiceNumber: string }>;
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
  dispatcherCredentials: null,
  createJobId: null,
  existingInvoiceJobId: null,
  existingInvoiceId: null,
  existingInvoiceNumber: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
};

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[invoice-create-ui] skipped: ${reason}`);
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
    password: `InvoiceCreate-${suffix}-Aa1!`,
  };
}

function futureScheduledStart(offsetHours = 1) {
  return new Date(Date.now() + offsetHours * 60 * 60 * 1000);
}

function skipIfSetupBlocked() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'invoice-create-ui fixture setup blocked');
}

function getFixturesOrSkip() {
  skipIfSetupBlocked();
  expect(setupState.ownerCredentials, 'owner credentials should be created by setup').not.toBeNull();
  expect(setupState.dispatcherCredentials, 'dispatcher credentials should be created by setup').not.toBeNull();
  expect(setupState.createJobId, 'create job should be created by setup').not.toBeNull();
  expect(setupState.existingInvoiceJobId, 'existing invoice job should be created by setup').not.toBeNull();
  expect(setupState.existingInvoiceNumber, 'existing invoice number should be created by setup').not.toBeNull();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    dispatcherCredentials: setupState.dispatcherCredentials as LoginCredentials,
    createJobId: setupState.createJobId as string,
    existingInvoiceJobId: setupState.existingInvoiceJobId as string,
    existingInvoiceNumber: setupState.existingInvoiceNumber as string,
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

async function createJobFixture(prisma: PrismaClientLike, branchId: string, suffix: string, label: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Invoice Create Customer ${label} ${suffix}`,
      phone: `081${randomBytes(4).toString('hex').slice(0, 7)}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Invoice Create Location ${label}`,
      addressLine1: `Invoice Create Address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Invoice Create ${label}`,
      scheduledStart: futureScheduledStart(1),
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  return job.id;
}

async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchId = `invoice-create-branch-${suffix}`;
  const ownerCredentials = buildCredentials('owner-invoice-create');
  const dispatcherCredentials = buildCredentials('dispatcher-invoice-create');
  const prisma = createPrismaClient();

  try {
    await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({
        data: { id: branchId, name: `Invoice Create Branch ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branch.id);

      await createUserFixture(transaction, branch.id, 'OWNER', ownerCredentials, `Invoice Create Owner ${suffix}`);
      await createUserFixture(transaction, branch.id, 'DISPATCHER', dispatcherCredentials, `Invoice Create Dispatcher ${suffix}`);

      setupState.createJobId = await createJobFixture(transaction, branch.id, suffix, 'new');
      setupState.existingInvoiceJobId = await createJobFixture(transaction, branch.id, suffix, 'existing');

      const existingInvoice = await transaction.invoice.create({
        data: {
          jobId: setupState.existingInvoiceJobId,
          invoiceNumber: `INV-CREATE-${suffix}`,
          status: 'ISSUED',
          subtotal: 900,
          taxAmount: 63,
          total: 963,
          issuedAt: new Date(),
        },
        select: { id: true, invoiceNumber: true },
      });
      setupState.existingInvoiceId = existingInvoice.id;
      setupState.existingInvoiceNumber = existingInvoice.invoiceNumber;
      setupState.ownerCredentials = ownerCredentials;
      setupState.dispatcherCredentials = dispatcherCredentials;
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
    console.warn('[invoice-create-ui] cleanup warning: created users could not be deactivated');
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
    ];
    const invoices = await prisma.invoice.findMany({
      where: { jobId: { in: setupState.createdJobIds } },
      select: { id: true },
    });
    const invoiceIds = invoices.map((invoice) => invoice.id);

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: setupState.createdUserIds } },
          { entityId: { in: [...createdEntityIds, ...invoiceIds] } },
        ],
      },
    });
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: setupState.createdJobIds } } });
    await prisma.payment.deleteMany({ where: { invoiceId: { in: invoiceIds } } });
    await prisma.invoice.deleteMany({ where: { id: { in: invoiceIds } } });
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
    console.warn('[invoice-create-ui] cleanup warning: fixture delete was incomplete; created users will be deactivated');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}

async function signIn(request: APIRequestContext, context: BrowserContext, credentials: LoginCredentials) {
  const session = await createAuthSession(request, credentials);
  await addAuthSessionToBrowserContext(context, session);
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

test('owner can open job detail and see create invoice form for a job without invoice', async ({ context, page, request }) => {
  const { ownerCredentials, createJobId } = getFixturesOrSkip();
  await signIn(request, context, ownerCredentials);

  await page.goto(`/jobs/${createJobId}`);

  await expect(page.getByRole('heading', { name: 'Invoice' })).toBeVisible();
  await expect(page.getByTestId('create-invoice-form')).toBeVisible();
  await expect(page.getByTestId('create-invoice-submit')).toBeVisible();
});

test('owner creates invoice from job detail and lands on issued invoice detail', async ({ context, page, request }) => {
  const { ownerCredentials, createJobId } = getFixturesOrSkip();
  await signIn(request, context, ownerCredentials);

  await page.goto(`/jobs/${createJobId}`);
  await page.getByLabel('Subtotal').fill('1000');
  await page.getByLabel('Tax').fill('70');
  await page.getByLabel('Due date').fill('2026-05-31');
  await page.getByTestId('create-invoice-submit').click();

  await expect(page).toHaveURL(/\/invoices\/[^/]+$/);
  await expect(page.getByText('ISSUED', { exact: true })).toBeVisible();
  const invoiceSummary = page.locator('section.card').filter({ has: page.getByRole('heading', { name: 'Invoice summary' }) });
  await expect(invoiceSummary.getByText(/1,070\.00/)).toBeVisible();
});

test('job detail shows existing invoice link instead of create form after invoice exists', async ({ context, page, request }) => {
  const { ownerCredentials, createJobId } = getFixturesOrSkip();
  await signIn(request, context, ownerCredentials);

  await page.goto(`/jobs/${createJobId}`);

  await expect(page.getByTestId('create-invoice-form')).toHaveCount(0);
  await expect(page.getByTestId('view-invoice-link')).toBeVisible();
});

test('dispatcher can open job detail but cannot see invoice creation action', async ({ context, page, request }) => {
  const { dispatcherCredentials, existingInvoiceJobId, existingInvoiceNumber } = getFixturesOrSkip();
  await signIn(request, context, dispatcherCredentials);

  await page.goto(`/jobs/${existingInvoiceJobId}`);

  await expect(page).toHaveURL(new RegExp(`/jobs/${existingInvoiceJobId}$`));
  await expect(page.getByRole('heading', { name: 'Invoice' })).toBeVisible();
  await expect(page.getByTestId('create-invoice-form')).toHaveCount(0);
  await expect(page.getByTestId('view-invoice-link')).toHaveCount(0);
  await expect(page.getByText(existingInvoiceNumber)).toHaveCount(0);
  await expect(page.getByText('Invoice creation is available to owner and admin accounts.')).toBeVisible();
});
