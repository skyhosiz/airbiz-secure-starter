// RTE: Shared types for payment slip storage hardening E2E helpers.
// Boundary: type-only test fixture contract; no runtime behavior.
import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'OWNER';
export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
export type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

export type InvoiceFixture = {
  id: string;
  invoiceNumber: string;
};

export type PaymentRecord = {
  id: string;
  invoiceId: string;
  status: PaymentStatus;
  slipObjectKey: string | null;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  branchId: string | null;
  ownerCredentials: LoginCredentials | null;
  staffInvoice: InvoiceFixture | null;
  publicInvoice: InvoiceFixture | null;
  rejectedInvoice: InvoiceFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};
