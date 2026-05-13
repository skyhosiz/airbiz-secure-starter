// RTE: Shared types for pending payment review queue E2E fixture modules.
// Boundary: type declarations only; no runtime payment behavior.
import type { PaymentFixtureIds, PaymentFixturePrismaClientLike } from '../payment-e2e-fixture-factory';
import type { LoginCredentials } from '../self-contained-fixtures';

export type InvoiceStatus = 'ISSUED' | 'PAID';
export type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
export type PaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

export type PendingPaymentReviewInvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
  paymentId: string;
};

export type PendingPaymentReviewSetupState = PaymentFixtureIds & {
  blocker: string | null;
  cleanup: string;
  createdPaymentIntentIds: string[];
  ownerCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  branchBAccountantCredentials: LoginCredentials | null;
  branchAInvoice: PendingPaymentReviewInvoiceFixture | null;
  branchBInvoice: PendingPaymentReviewInvoiceFixture | null;
  duplicateInvoice: PendingPaymentReviewInvoiceFixture | null;
  amountMismatchInvoice: PendingPaymentReviewInvoiceFixture | null;
  expiredIntentInvoice: PendingPaymentReviewInvoiceFixture | null;
};

export type PendingPaymentReviewPrismaClientLike = PaymentFixturePrismaClientLike & {
  paymentIntent: NonNullable<PaymentFixturePrismaClientLike['paymentIntent']>;
  notificationEvent: NonNullable<PaymentFixturePrismaClientLike['notificationEvent']>;
  invoice: PaymentFixturePrismaClientLike['invoice'] & {
    findUnique(args: { where: { id: string }; select: { status: true } }): Promise<{ status: InvoiceStatus } | null>;
  };
  payment: PaymentFixturePrismaClientLike['payment'] & {
    findUnique(args: { where: { id: string }; select: { status: true } }): Promise<{ status: PaymentStatus } | null>;
  };
};

export type CreatePendingInvoiceOptions = {
  paymentAmount?: number;
  duplicatePendingPaymentCount?: number;
  createPaymentIntent?: boolean;
  paymentIntentStatus?: PaymentIntentStatus;
  paymentIntentExpiresAt?: Date;
};
