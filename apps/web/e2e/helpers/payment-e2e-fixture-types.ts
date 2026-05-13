// RTE: Shared types for invoice/payment E2E fixture setup and cleanup.
// Boundary: compile-time fixture contracts only; no runtime app behavior.
export type PaymentFixtureUserRole = 'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'DISPATCHER' | 'TECHNICIAN';
export type PaymentFixtureInvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
export type PaymentFixturePaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
export type PaymentFixturePaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

export type PaymentFixtureIds = {
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
  createdPaymentIds: string[];
  createdPaymentIntentIds?: string[];
};

export type InvoiceWorkOrderFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
  jobId: string;
};

export type CreateInvoiceWorkOrderOptions = {
  customerFullName: string;
  customerPhone?: string;
  customerNotes?: string;
  serviceLocationLabel: string;
  serviceLocationAddressLine1: string;
  serviceType: string;
  scheduledStart: Date;
  problemSummary?: string;
  technicianNotes?: string;
  internalCost?: number;
  customerPrice?: number;
  invoiceNumber: string;
  invoiceStatus: PaymentFixtureInvoiceStatus;
  subtotal: number;
  taxAmount: number;
  total: number;
  issuedAt: Date;
  dueAt?: Date;
  selectJobId?: boolean;
};

export type CleanupOptions = {
  deleteAuditLogs?: boolean;
  deleteJobPhotos?: boolean;
  deleteNotificationEvents?: boolean;
  deletePaymentIntents?: boolean;
  includePaymentsByInvoice?: boolean;
  paymentDeleteMode?: 'ids' | 'invoiceIds';
};
