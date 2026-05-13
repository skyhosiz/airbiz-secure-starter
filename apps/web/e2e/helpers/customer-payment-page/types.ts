// RTE: Shared types for customer payment page E2E fixtures.
// Boundary: type-only test helper contract; no runtime behavior.
import type { LoginCredentials } from '../self-contained-fixtures';

export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';

export type InvoiceFixture = {
  id: string;
  invoiceNumber: string;
  token: string;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  branchId: string | null;
  ownerCredentials: LoginCredentials | null;
  primaryInvoice: InvoiceFixture | null;
  validationInvoice: InvoiceFixture | null;
  expiredToken: string | null;
  revokedToken: string | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};

export type PublicPaymentLinkResponse = {
  token: string;
};

export type StaffInvoiceResponse = {
  status: InvoiceStatus;
};

export type PaymentRecord = {
  id: string;
  invoiceId: string;
  status: string;
};
