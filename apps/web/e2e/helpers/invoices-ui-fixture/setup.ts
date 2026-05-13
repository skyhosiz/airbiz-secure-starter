// RTE: Fixture setup for staff invoice UI payment review E2E.
// Boundary: creates test-only branch, users, jobs, and invoices.
import {
  createInvoiceWorkOrderFixture,
  createPaymentFixtureUser,
  futureDate,
  randomInvoiceUiPhone,
  type PaymentFixturePrismaClientLike,
} from '../payment-e2e-fixture-factory';
import { createPrismaClient, type LoginCredentials, uniqueSuffix } from '../self-contained-fixtures';
import { assertInvoicesUiFixtureSafetyGate } from './safety';
import { invoicesUiState, setInvoicesUiSetupBlocker } from './state';
import type { InvoicesUiPrismaClientLike } from './types';

function buildInvoicesUiCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();
  return { email: `${prefix}-${suffix}@example.com`, password: `InvoicesUi-${suffix}-Aa1!` };
}

async function createInvoiceFixture(prisma: PaymentFixturePrismaClientLike, branchId: string, suffix: string, label: string) {
  const invoice = await createInvoiceWorkOrderFixture(prisma, invoicesUiState, branchId, {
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

  return { invoiceId: invoice.invoiceId, invoiceNumber: invoice.invoiceNumber, jobId: invoice.jobId };
}

async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchId = `invoice-ui-branch-${suffix}`;
  const otherBranchId = `invoice-ui-other-branch-${suffix}`;
  const accountantCredentials = buildInvoicesUiCredentials('accountant-invoices-ui');
  const technicianCredentials = buildInvoicesUiCredentials('technician-invoices-ui');
  const prisma = createPrismaClient<InvoicesUiPrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({ data: { id: branchId, name: `Invoice UI Branch ${suffix}` }, select: { id: true } });
      invoicesUiState.createdBranchIds.push(branch.id);
      await createPaymentFixtureUser(transaction, invoicesUiState, branch.id, 'ACCOUNTANT', accountantCredentials, `Invoice UI Accountant ${suffix}`);
      await createPaymentFixtureUser(transaction, invoicesUiState, branch.id, 'TECHNICIAN', technicianCredentials, `Invoice UI Technician ${suffix}`);
      invoicesUiState.primaryInvoice = await createInvoiceFixture(transaction, branch.id, suffix, 'primary');
      invoicesUiState.rejectInvoice = await createInvoiceFixture(transaction, branch.id, suffix, 'reject');

      const otherBranch = await transaction.branch.create({
        data: { id: otherBranchId, name: `Invoice UI Other Branch ${suffix}` },
        select: { id: true },
      });
      invoicesUiState.createdBranchIds.push(otherBranch.id);
      invoicesUiState.otherBranchInvoice = await createInvoiceFixture(transaction, otherBranch.id, suffix, 'other');
      invoicesUiState.accountantCredentials = accountantCredentials;
      invoicesUiState.technicianCredentials = technicianCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupInvoicesUiFixtures() {
  const safetyBlocker = await assertInvoicesUiFixtureSafetyGate();

  if (safetyBlocker) {
    setInvoicesUiSetupBlocker(safetyBlocker);
    return;
  }

  try {
    await createSelfContainedFixtures();
  } catch {
    setInvoicesUiSetupBlocker('fixture-setup-failed');
  }
}
