// RTE: Self-contained fixtures for staff invoice UI payment review E2E coverage.
// Boundary: test fixture plumbing only; does not alter app auth, API, storage, or payment behavior.
import { expect, test, type APIRequestContext, type BrowserContext } from '@playwright/test';
import { addAuthSessionToBrowserContext, createAuthSession, getApiURL } from './auth';
import {
  assertPaymentFixtureSafetyGate,
  createInvoiceWorkOrderFixture,
  createPaymentFixtureUser,
  deleteCreatedPaymentFixtureRows,
  futureDate,
  randomInvoiceUiPhone,
  type PaymentFixtureIds,
  type PaymentFixturePrismaClientLike,
} from './payment-e2e-fixture-factory';
import { ONE_PIXEL_PNG } from './payment-fixtures';
import { createPrismaClient, type LoginCredentials, uniqueSuffix } from './self-contained-fixtures';

const ALLOWED_DIRTY_PATHS = new Set([
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/invoice-slip.rules.ts',
  'apps/web/app/invoices',
  'apps/web/app/invoices/page.tsx',
  'apps/web/app/invoices/[id]/page.tsx',
  'apps/web/app/invoices/InvoicePaymentReviewActions.tsx',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/invoices/InvoicePaymentSlipForm.tsx',
  'apps/web/app/invoices/InvoicePaymentInstructions.tsx',
  'apps/web/app/invoices/invoice-status.ts',
  'apps/web/e2e/helpers/invoices-ui-fixtures.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-factory.ts',
  'apps/web/e2e/invoices-ui.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

export type InvoiceUiFixture = {
  invoiceId: string;
  invoiceNumber: string;
  jobId: string;
};

type SetupState = PaymentFixtureIds & {
  blocker: string | null;
  cleanup: string;
  residue: string;
  accountantCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  primaryInvoice: InvoiceUiFixture | null;
  rejectInvoice: InvoiceUiFixture | null;
  otherBranchInvoice: InvoiceUiFixture | null;
};

type PrismaClientLike = PaymentFixturePrismaClientLike & {
  payment: PaymentFixturePrismaClientLike['payment'] & {
    findMany(args: { where: { invoiceId: { in: string[] } }; select: { id: true } }): Promise<Array<{ id: string }>>;
    findFirst(args: {
      where: { invoiceId: string };
      select: { id: true; slipObjectKey: true; status: true };
      orderBy: { createdAt: 'desc' };
    }): Promise<{ id: string; slipObjectKey: string | null; status: string } | null>;
  };
  auditLog: NonNullable<PaymentFixturePrismaClientLike['auditLog']>;
  jobPhoto: NonNullable<PaymentFixturePrismaClientLike['jobPhoto']>;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  accountantCredentials: null,
  technicianCredentials: null,
  primaryInvoice: null,
  rejectInvoice: null,
  otherBranchInvoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
  createdPaymentIds: [],
};

function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[invoices-ui] skipped: ${reason}`);
}

async function assertFixtureSafetyGate() {
  return assertPaymentFixtureSafetyGate(ALLOWED_DIRTY_PATHS, {
    webURL: process.env.PLAYWRIGHT_BASE_URL?.trim() || 'http://localhost:3000',
    webUnreachableBlocker: 'web-login-unreachable',
  });
}

function buildInvoicesUiCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `InvoicesUi-${suffix}-Aa1!`,
  };
}

async function createInvoiceFixture(prisma: PaymentFixturePrismaClientLike, branchId: string, suffix: string, label: string) {
  const invoice = await createInvoiceWorkOrderFixture(prisma, setupState, branchId, {
    customerFullName: `Invoices UI Customer ${label} ${suffix}`,
    customerPhone: randomInvoiceUiPhone(),
    serviceLocationLabel: `Invoices UI Location ${label}`,
    serviceLocationAddressLine1: `Invoices UI Address ${suffix}`,
    serviceType: `Invoice UI ${label}`,
    scheduledStart: futureDate(60 * 60 * 1000),
    invoiceNumber: `INV-UI-${label.toUpperCase()}-${suffix}`,
    invoiceStatus: 'ISSUED',
    subtotal: 1000,
    taxAmount: 70,
    total: 1070,
    issuedAt: new Date(),
    selectJobId: true,
  });

  return {
    invoiceId: invoice.invoiceId,
    invoiceNumber: invoice.invoiceNumber,
    jobId: invoice.jobId,
  };
}

async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchId = `invoice-ui-branch-${suffix}`;
  const otherBranchId = `invoice-ui-other-branch-${suffix}`;
  const accountantCredentials = buildInvoicesUiCredentials('accountant-invoices-ui');
  const technicianCredentials = buildInvoicesUiCredentials('technician-invoices-ui');
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({
        data: { id: branchId, name: `Invoice UI Branch ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branch.id);

      await createPaymentFixtureUser(transaction, setupState, branch.id, 'ACCOUNTANT', accountantCredentials, `Invoice UI Accountant ${suffix}`);
      await createPaymentFixtureUser(transaction, setupState, branch.id, 'TECHNICIAN', technicianCredentials, `Invoice UI Technician ${suffix}`);

      setupState.primaryInvoice = await createInvoiceFixture(transaction, branch.id, suffix, 'primary');
      setupState.rejectInvoice = await createInvoiceFixture(transaction, branch.id, suffix, 'reject');

      const otherBranch = await transaction.branch.create({
        data: { id: otherBranchId, name: `Invoice UI Other Branch ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(otherBranch.id);
      setupState.otherBranchInvoice = await createInvoiceFixture(transaction, otherBranch.id, suffix, 'other');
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

  const prisma = createPrismaClient<PrismaClientLike>();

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

export async function teardownInvoicesUiFixtures() {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await deleteCreatedPaymentFixtureRows(prisma, setupState, {
      deleteAuditLogs: true,
      deleteJobPhotos: true,
      includePaymentsByInvoice: true,
    });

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

export async function setupInvoicesUiFixtures() {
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
}

export async function cleanupInvoicesUiFixtures() {
  if (setupState.createdBranchIds.length === 0 && setupState.createdUserIds.length === 0) {
    setupState.cleanup = 'not-needed';
    return;
  }

  await teardownInvoicesUiFixtures();
}

export function skipInvoicesUiIfSetupBlocked() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'invoices-ui fixture setup blocked');
}

export function getInvoicesUiFixturesOrSkip() {
  skipInvoicesUiIfSetupBlocked();
  expect(setupState.accountantCredentials, 'accountant credentials should be created by setup').not.toBeNull();
  expect(setupState.technicianCredentials, 'technician credentials should be created by setup').not.toBeNull();
  expect(setupState.primaryInvoice, 'primary invoice should be created by setup').not.toBeNull();
  expect(setupState.rejectInvoice, 'reject invoice should be created by setup').not.toBeNull();
  expect(setupState.otherBranchInvoice, 'other branch invoice should be created by setup').not.toBeNull();

  return {
    accountantCredentials: setupState.accountantCredentials as LoginCredentials,
    technicianCredentials: setupState.technicianCredentials as LoginCredentials,
    primaryInvoice: setupState.primaryInvoice as InvoiceUiFixture,
    rejectInvoice: setupState.rejectInvoice as InvoiceUiFixture,
    otherBranchInvoice: setupState.otherBranchInvoice as InvoiceUiFixture,
  };
}

export async function signInAsInvoiceUiAccountant(request: APIRequestContext, context: BrowserContext) {
  const { accountantCredentials } = getInvoicesUiFixturesOrSkip();
  const session = await createAuthSession(request, accountantCredentials);
  await addAuthSessionToBrowserContext(context, session);
}

export async function uploadInvoiceUiSlip(
  request: APIRequestContext,
  apiURL: string,
  invoiceId: string,
  options?: { mimeType?: string; buffer?: Buffer },
) {
  return request.post(`${apiURL}/invoices/${invoiceId}/payment-slips/upload`, {
    multipart: {
      amount: '1070',
      method: 'PROMPTPAY',
      reference: `promptpay-${Date.now()}`,
      slip: {
        name: `invoice-slip-${Date.now()}.${options?.mimeType === 'text/plain' ? 'txt' : 'png'}`,
        mimeType: options?.mimeType ?? 'image/png',
        buffer: options?.buffer ?? ONE_PIXEL_PNG,
      },
    },
  });
}

export async function findLatestInvoiceUiPayment(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.payment.findFirst({
      where: { invoiceId },
      select: { id: true, slipObjectKey: true, status: true },
      orderBy: { createdAt: 'desc' },
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function createStoredInvoiceUiSlipPayment(invoiceId: string, objectKey: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const payment = await prisma.payment.create({
      data: {
        invoiceId,
        method: 'PROMPTPAY',
        status: 'PENDING_VERIFICATION',
        amount: 1070,
        reference: `branch-scope-${Date.now()}`,
        slipObjectKey: objectKey,
        submittedAt: new Date(),
        paidAt: new Date(),
      },
      select: { id: true },
    });
    setupState.createdPaymentIds.push(payment.id);

    return payment;
  } finally {
    await prisma.$disconnect();
  }
}
