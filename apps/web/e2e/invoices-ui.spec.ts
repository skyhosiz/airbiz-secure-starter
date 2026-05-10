// RTE: Verifies staff invoice UI auth and manual payment review from focused local/dev fixtures.
// Boundary: UI proof only; does not test bank integrations, OCR, public payment links, or tax invoice behavior.
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { expect, test, type APIRequestContext, type BrowserContext } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { addAuthSessionToBrowserContext, authenticateBrowserContext, createAuthSession, getApiURL } from './helpers/auth';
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
  'apps/web/app/invoices',
  'apps/web/app/invoices/page.tsx',
  'apps/web/app/invoices/[id]/page.tsx',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/invoices/InvoicePaymentSlipForm.tsx',
  'apps/web/app/invoices/InvoicePaymentReviewActions.tsx',
  'apps/web/app/invoices/InvoicePaymentInstructions.tsx',
  'apps/web/app/invoices/invoice-status.ts',
  'apps/web/e2e/invoices-ui.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

type UserRole = 'ACCOUNTANT' | 'TECHNICIAN';
type InvoiceStatus = 'ISSUED';

type LoginCredentials = {
  email: string;
  password: string;
};

type InvoiceFixture = {
  invoiceId: string;
  invoiceNumber: string;
  jobId: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  accountantCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  primaryInvoice: InvoiceFixture | null;
  rejectInvoice: InvoiceFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
  createdPaymentIds: string[];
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
        status: InvoiceStatus;
        subtotal: number;
        taxAmount: number;
        total: number;
        issuedAt: Date;
      };
      select: { id: true; invoiceNumber: true; jobId: true };
    }): Promise<{ id: string; invoiceNumber: string; jobId: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    findMany(args: { where: { invoiceId: { in: string[] } }; select: { id: true } }): Promise<Array<{ id: string }>>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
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
  accountantCredentials: null,
  technicianCredentials: null,
  primaryInvoice: null,
  rejectInvoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
  createdPaymentIds: [],
};

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[invoices-ui] skipped: ${reason}`);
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
    password: `InvoicesUi-${suffix}-Aa1!`,
  };
}

function futureScheduledStart(offsetHours = 1) {
  return new Date(Date.now() + offsetHours * 60 * 60 * 1000);
}

function skipIfSetupBlocked() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'invoices-ui fixture setup blocked');
}

function getFixturesOrSkip() {
  skipIfSetupBlocked();
  expect(setupState.accountantCredentials, 'accountant credentials should be created by setup').not.toBeNull();
  expect(setupState.technicianCredentials, 'technician credentials should be created by setup').not.toBeNull();
  expect(setupState.primaryInvoice, 'primary invoice should be created by setup').not.toBeNull();
  expect(setupState.rejectInvoice, 'reject invoice should be created by setup').not.toBeNull();

  return {
    accountantCredentials: setupState.accountantCredentials as LoginCredentials,
    technicianCredentials: setupState.technicianCredentials as LoginCredentials,
    primaryInvoice: setupState.primaryInvoice as InvoiceFixture,
    rejectInvoice: setupState.rejectInvoice as InvoiceFixture,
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

async function createInvoiceFixture(prisma: PrismaClientLike, branchId: string, suffix: string, label: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Invoices UI Customer ${label} ${suffix}`,
      phone: `080${randomBytes(4).toString('hex').slice(0, 7)}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Invoices UI Location ${label}`,
      addressLine1: `Invoices UI Address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Invoice UI ${label}`,
      scheduledStart: futureScheduledStart(1),
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-UI-${label.toUpperCase()}-${suffix}`,
      status: 'ISSUED',
      subtotal: 1000,
      taxAmount: 70,
      total: 1070,
      issuedAt: new Date(),
    },
    select: { id: true, invoiceNumber: true, jobId: true },
  });
  setupState.createdInvoiceIds.push(invoice.id);

  return {
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    jobId: invoice.jobId,
  };
}

async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchId = `invoice-ui-branch-${suffix}`;
  const accountantCredentials = buildCredentials('accountant-invoices-ui');
  const technicianCredentials = buildCredentials('technician-invoices-ui');
  const prisma = createPrismaClient();

  try {
    await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({
        data: { id: branchId, name: `Invoice UI Branch ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branch.id);

      await createUserFixture(transaction, branch.id, 'ACCOUNTANT', accountantCredentials, `Invoice UI Accountant ${suffix}`);
      await createUserFixture(transaction, branch.id, 'TECHNICIAN', technicianCredentials, `Invoice UI Technician ${suffix}`);

      setupState.primaryInvoice = await createInvoiceFixture(transaction, branch.id, suffix, 'primary');
      setupState.rejectInvoice = await createInvoiceFixture(transaction, branch.id, suffix, 'reject');
      setupState.accountantCredentials = accountantCredentials;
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
    console.warn('[invoices-ui] cleanup warning: created users could not be deactivated');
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
      ...setupState.createdPaymentIds,
    ];
    const payments = await prisma.payment.findMany({
      where: { invoiceId: { in: setupState.createdInvoiceIds } },
      select: { id: true },
    });
    const paymentIds = Array.from(new Set([...setupState.createdPaymentIds, ...payments.map((payment) => payment.id)]));

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: setupState.createdUserIds } },
          { entityId: { in: createdEntityIds } },
        ],
      },
    });
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: setupState.createdJobIds } } });
    await prisma.payment.deleteMany({ where: { id: { in: paymentIds } } });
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
    console.warn('[invoices-ui] cleanup warning: fixture delete was incomplete; created users will be deactivated');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}

async function signInAsAccountant(request: APIRequestContext, context: BrowserContext) {
  const { accountantCredentials } = getFixturesOrSkip();
  const session = await createAuthSession(request, accountantCredentials);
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

test('invoices redirects unauthenticated users to login', async ({ page }) => {
  skipIfSetupBlocked();

  await page.goto('/invoices');

  await expect(page).toHaveURL(/\/login\?redirectTo=%2Finvoices$|\/login\?redirectTo=\/invoices$/);
});

test('invoices shows access denied for technician users', async ({ context, page, request }) => {
  const { technicianCredentials } = getFixturesOrSkip();
  await authenticateBrowserContext(request, context, technicianCredentials);

  await page.goto('/invoices');

  await expect(page).toHaveURL(/\/invoices$/);
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงใบแจ้งหนี้' })).toBeVisible();
});

test('accountant can open invoice list and detail', async ({ context, page, request }) => {
  const { primaryInvoice } = getFixturesOrSkip();
  await signInAsAccountant(request, context);

  await page.goto('/invoices');
  await expect(page.getByRole('heading', { name: 'ใบแจ้งหนี้' })).toBeVisible();
  await expect(page.getByText(primaryInvoice.invoiceNumber)).toBeVisible();

  await page.getByRole('link', { name: primaryInvoice.invoiceNumber }).click();
  await expect(page).toHaveURL(new RegExp(`/invoices/${primaryInvoice.invoiceId}$`));
  await expect(page.getByRole('heading', { name: primaryInvoice.invoiceNumber })).toBeVisible();
  await expect(page.getByText('Invoice summary')).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions')).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions').getByText('฿1,070.00')).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions').getByText(primaryInvoice.invoiceNumber)).toBeVisible();
  await expect(page.getByText('ชำระผ่าน PromptPay หรือโอนธนาคาร')).toBeVisible();
  await expect(page.getByText(/K PLUS, Krungthai NEXT, SCB EASY, Bangkok Bank/)).toBeVisible();
  await expect(page.getByText('ระบบนี้ยังไม่ตรวจสอบการชำระเงินอัตโนมัติ')).toBeVisible();
  await expect(page.getByText('ยังไม่ได้ตั้งค่าข้อมูลรับชำระเงิน')).toBeVisible();
});

test('staff can submit slip metadata and verify payment', async ({ context, page, request }) => {
  const { primaryInvoice } = getFixturesOrSkip();
  await signInAsAccountant(request, context);

  await page.goto(`/invoices/${primaryInvoice.invoiceId}`);
  await page.getByLabel('Amount').fill('1070');
  await page.getByLabel('Slip object key / metadata').fill(`e2e/invoices-ui/${uniqueSuffix()}/promptpay-slip.jpg`);
  await page.getByLabel('Reference').fill(`promptpay-${Date.now()}`);
  await page.getByTestId('invoice-slip-submit').click();

  await expect(page.getByText('PENDING_VERIFICATION')).toBeVisible();
  await page.getByTestId('invoice-payment-verify').click();

  await expect(page.getByText('VERIFIED', { exact: true })).toBeVisible();
  await expect(page.getByText('PAID', { exact: true })).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions').getByText('ใบแจ้งหนี้นี้ชำระเงินแล้ว')).toBeVisible();
  await expect(page.getByTestId('thai-payment-instructions').getByText('หลังโอนแล้ว ให้ส่งหลักฐานสลิปให้ทีมงานตรวจสอบ')).toHaveCount(0);
});

test('staff can reject payment while invoice remains issued', async ({ context, page, request }) => {
  const { rejectInvoice } = getFixturesOrSkip();
  await signInAsAccountant(request, context);

  await page.goto(`/invoices/${rejectInvoice.invoiceId}`);
  await page.getByLabel('Amount').fill('1070');
  await page.getByLabel('Method').selectOption('TRANSFER');
  await page.getByLabel('Slip object key / metadata').fill(`e2e/invoices-ui/${uniqueSuffix()}/transfer-slip.jpg`);
  await page.getByLabel('Reference').fill(`transfer-${Date.now()}`);
  await page.getByTestId('invoice-slip-submit').click();

  await expect(page.getByText('PENDING_VERIFICATION')).toBeVisible();
  await page.getByLabel('Rejection reason').fill('Slip amount does not match invoice');
  await page.getByTestId('invoice-payment-reject').click();

  await expect(page.getByText('REJECTED', { exact: true })).toBeVisible();
  await expect(page.getByText('Slip amount does not match invoice')).toBeVisible();
  await expect(page.getByText('ISSUED', { exact: true })).toBeVisible();
});
