import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'DISPATCHER' | 'TECHNICIAN';
export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';

export type PublicPaymentLinkResponse = {
  token: string;
  publicPath: string;
  publicUrl: string | null;
  expiresAt: string;
};

export type PublicPaymentLinkMetadata = {
  enabled: boolean;
  status: 'NOT_CREATED' | 'ACTIVE' | 'EXPIRED' | 'REVOKED';
  createdAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  token?: string;
};

export type PublicInvoiceResponse = {
  invoiceNumber: string;
  total: string;
  dueAt: string | null;
  paymentStatus: 'AWAITING_PAYMENT' | 'PENDING_VERIFICATION' | 'PAID' | 'CLOSED';
  paymentInstructions: { invoiceNumber: string; total: string; dueAt: string | null };
  customer: { fullName: string };
  service: { type: string; locationLabel: string };
  business: { name: string };
};

export type PublicUploadPaymentSlipResponse = {
  paymentStatus: 'PENDING_VERIFICATION';
  method: 'PROMPTPAY' | 'TRANSFER';
  amount: string;
  reference: string | null;
  submittedAt: string;
  paidAt: string;
};

export type StaffInvoiceResponse = {
  status: InvoiceStatus;
  payments: Array<{ id: string; status: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' }>;
};

export type BranchFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  branchA: BranchFixture | null;
  branchB: BranchFixture | null;
  credentials: Partial<Record<UserRole | 'BRANCH_B_ACCOUNTANT', LoginCredentials>>;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};
