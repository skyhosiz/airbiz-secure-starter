// RTE: Shared types for the customer payment happy-path E2E fixture modules.
// Boundary: type declarations only; no runtime payment behavior.
import type { PaymentFixtureIds, PaymentFixturePrismaClientLike } from '../payment-e2e-fixture-factory';
import type { LoginCredentials } from '../self-contained-fixtures';

type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

export type CustomerPaymentHappyPathInvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

export type CustomerPaymentHappyPathStaffInvoiceResponse = {
  status: InvoiceStatus;
};

export type CustomerPaymentHappyPathState = {
  id: string;
  status: InvoiceStatus;
  payments: Array<{ id: string; status: PaymentStatus; invoiceId: string }>;
};

export type CustomerPaymentHappyPathSetupState = PaymentFixtureIds & {
  blocker: string | null;
  cleanup: string;
  ownerCredentials: LoginCredentials | null;
  invoice: CustomerPaymentHappyPathInvoiceFixture | null;
};

export type CustomerPaymentHappyPathPrismaClientLike = PaymentFixturePrismaClientLike & {
  invoice: PaymentFixturePrismaClientLike['invoice'] & {
    findUnique(args: {
      where: { id: string };
      select: {
        id: true;
        status: true;
        payments: {
          orderBy: { createdAt: 'desc' };
          take: 1;
          select: { id: true; status: true; invoiceId: true };
        };
      };
    }): Promise<CustomerPaymentHappyPathState | null>;
  };
  auditLog: NonNullable<PaymentFixturePrismaClientLike['auditLog']>;
  notificationEvent: NonNullable<PaymentFixturePrismaClientLike['notificationEvent']>;
};
