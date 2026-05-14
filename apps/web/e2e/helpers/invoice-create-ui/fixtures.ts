import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { createJobFixture } from './job-fixtures';
import { setupState } from './state';
import type { LoginCredentials, PrismaClientLike } from './types';
import { createUserFixture } from './user-fixtures';

function buildCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `InvoiceCreate-${suffix}-Aa1!`,
  };
}

export async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchId = `invoice-create-branch-${suffix}`;
  const ownerCredentials = buildCredentials('owner-invoice-create');
  const dispatcherCredentials = buildCredentials('dispatcher-invoice-create');
  const prisma = createPrismaClient<PrismaClientLike>();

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
