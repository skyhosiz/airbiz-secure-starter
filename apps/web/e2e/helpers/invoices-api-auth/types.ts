// RTE: Shared invoices API auth E2E types.
// Boundary: test fixture and response shapes only.
import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'ACCOUNTANT' | 'TECHNICIAN';
export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
export type PaymentMethod = 'PROMPTPAY' | 'TRANSFER';
export type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

export type InvoiceResponse = {
  id: string;
  jobId: string;
  status: InvoiceStatus;
  payments: PaymentResponse[];
};

export type PaymentResponse = {
  id: string;
  invoiceId: string;
  status: PaymentStatus;
  method: PaymentMethod;
  slipObjectKey?: string | null;
  rejectionReason?: string | null;
};

export type InvoiceListSummaryResponse = {
  totalInvoices: number;
  rowLimit: number;
  invoices: Array<{
    id: string;
    jobId: string;
    invoiceNumber: string;
    status: InvoiceStatus;
    payments: PaymentResponse[];
  }>;
};

export type BranchFixture = {
  branchId: string;
  invoiceJobId: string;
  rejectJobId: string;
  branchScopeJobId: string;
  branchScopeInvoiceId?: string;
  branchScopePaymentId?: string;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchA: BranchFixture | null;
  branchB: BranchFixture | null;
  accountantCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
  createdPaymentIds: string[];
  primaryInvoiceId: string | null;
  primaryPaymentId: string | null;
};
