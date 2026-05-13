// RTE: Shared contracts for payment notification outbox E2E helper modules.
// Boundary: compile-time test contracts only; no runtime app behavior.
import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'OWNER' | 'ACCOUNTANT';
export type InvoiceStatus = 'ISSUED' | 'PAID';
export type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
export type PaymentMethod = 'PROMPTPAY' | 'TRANSFER';
export type NotificationEventType =
  | 'PAYMENT_SLIP_SUBMITTED'
  | 'PAYMENT_VERIFIED'
  | 'PAYMENT_REJECTED'
  | 'PAYMENT_LINK_CREATED'
  | 'PAYMENT_LINK_REVOKED';
export type NotificationEventStatus = 'PENDING' | 'PROCESSED' | 'CANCELLED' | 'FAILED';

export type InvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

export type PaymentFixture = InvoiceFixture & {
  paymentId: string;
};

export type NotificationEventRecord = {
  id: string;
  branchId: string;
  type: NotificationEventType;
  entityType: string;
  entityId: string;
  status: NotificationEventStatus;
  dedupeKey: string | null;
  payloadJson: unknown;
  createdByUserId: string | null;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  ownerCredentials: LoginCredentials | null;
  branchBAccountantCredentials: LoginCredentials | null;
  linkInvoice: InvoiceFixture | null;
  publicUploadInvoice: InvoiceFixture | null;
  staffSubmitInvoice: InvoiceFixture | null;
  verifyPayment: PaymentFixture | null;
  rejectPayment: PaymentFixture | null;
  branchBInvoice: InvoiceFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};
