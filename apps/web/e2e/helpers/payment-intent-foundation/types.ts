// RTE: Shared contracts for PaymentIntent foundation E2E helper modules.
// Boundary: compile-time test contracts only; no runtime app behavior.
import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'OWNER' | 'ADMIN' | 'ACCOUNTANT';
export type InvoiceStatus = 'ISSUED' | 'PAID';
export type PaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
export type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

export type InvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

export type PaymentIntentRecord = {
  id: string;
  branchId: string;
  invoiceId: string;
  expectedAmount: { toString(): string };
  currency: string;
  status: PaymentIntentStatus;
  reference: string;
  expiresAt: Date;
  createdByUserId: string | null;
  cancelledAt: Date | null;
  cancelledByUserId: string | null;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  branchA: { id: string; linkInvoice: InvoiceFixture; uploadInvoice: InvoiceFixture; expiryInvoice: InvoiceFixture } | null;
  branchB: { id: string; linkInvoice: InvoiceFixture } | null;
  credentials: Partial<Record<UserRole | 'BRANCH_B_ACCOUNTANT', LoginCredentials>>;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};

export type PublicPaymentLinkMetadata = {
  token?: string;
  publicPaymentTokenHash?: string;
  paymentIntent: {
    status: PaymentIntentStatus;
    reference: string;
    expectedAmount: string;
    currency: string;
    expiresAt: string;
    id?: string;
    branchId?: string;
  } | null;
};

export type PublicInvoiceResponse = {
  invoiceNumber: string;
  paymentStatus: 'AWAITING_PAYMENT' | 'PENDING_VERIFICATION' | 'PAID' | 'CLOSED';
  paymentIntent: {
    reference: string;
    expectedAmount: string;
    currency: string;
    expiresAt: string;
    id?: string;
    branchId?: string;
  } | null;
};
