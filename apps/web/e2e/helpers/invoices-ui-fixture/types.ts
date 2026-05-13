// RTE: Shared types for staff invoice UI payment review E2E fixture modules.
// Boundary: type declarations only; no runtime payment behavior.
import type { PaymentFixtureIds, PaymentFixturePrismaClientLike } from '../payment-e2e-fixture-factory';
import type { LoginCredentials } from '../self-contained-fixtures';

export type InvoiceUiFixture = {
  invoiceId: string;
  invoiceNumber: string;
  jobId: string;
};

export type InvoicesUiSetupState = PaymentFixtureIds & {
  blocker: string | null;
  cleanup: string;
  residue: string;
  accountantCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  primaryInvoice: InvoiceUiFixture | null;
  rejectInvoice: InvoiceUiFixture | null;
  otherBranchInvoice: InvoiceUiFixture | null;
};

export type InvoicesUiPrismaClientLike = PaymentFixturePrismaClientLike & {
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
