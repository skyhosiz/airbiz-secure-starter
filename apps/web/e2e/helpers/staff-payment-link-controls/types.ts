// RTE: Shared types for staff payment-link controls E2E helpers.
// Boundary: type-only test fixture contract; no runtime behavior.
import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'OWNER' | 'TECHNICIAN';
export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';

export type InvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  ownerCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  invoice: InvoiceFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};
