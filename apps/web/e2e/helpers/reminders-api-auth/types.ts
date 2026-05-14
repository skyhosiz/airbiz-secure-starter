// RTE: Shared reminder API auth E2E types.
// Boundary: compile-time contracts for test fixtures and dry-run responses only.
import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'OWNER' | 'ADMIN' | 'TECHNICIAN';
export type InvoiceStatus = 'ISSUED' | 'PAID' | 'OVERDUE';
export type JobStatus = 'SCHEDULED' | 'EN_ROUTE' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type ReminderRecipientStatus = 'ready' | 'missing_line_user_id';
export type ReminderRecipient = { lineUserIdMasked: string | null; phoneMasked: string | null };
export type ReminderCandidate = {
  invoiceId: string;
  invoiceNumber: string;
  invoiceStatus: InvoiceStatus;
  customerName: string;
  recipientStatus: ReminderRecipientStatus;
  recipient: ReminderRecipient;
  messagePreview: string;
};
export type InvoiceReminderResponse = { type: 'invoice'; mode: 'dry_run'; sent: false; candidates: ReminderCandidate[] };
export type JobReminderCandidate = {
  jobId: string;
  jobStatus: JobStatus;
  serviceType: string;
  scheduledStart: string;
  serviceLocationLabel: string;
  recipientStatus: ReminderRecipientStatus;
  recipient: ReminderRecipient;
  messagePreview: string;
};
export type JobReminderResponse = { type: 'job'; mode: 'dry_run'; sent: false; candidates: JobReminderCandidate[] };
export type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  ownerCredentials: LoginCredentials | null;
  adminCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  branchAIssuedInvoiceId: string | null;
  branchAIssuedInvoiceNumber: string | null;
  branchAOverdueInvoiceId: string | null;
  branchAPaidInvoiceId: string | null;
  branchBInvoiceNumber: string | null;
  branchAUpcomingJobId: string | null;
  branchAMissingLineJobId: string | null;
  branchACompletedJobId: string | null;
  branchACancelledJobId: string | null;
  branchAEnRouteJobId: string | null;
  branchAInProgressJobId: string | null;
  branchAPastScheduledJobId: string | null;
  branchBJobServiceType: string | null;
  branchAUpcomingJobServiceType: string | null;
  branchAUpcomingJobLocationLabel: string | null;
  fullLineUserId: string | null;
  fullPhone: string | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};
type DeleteById = (args: { where: { id: { in: string[] } } }) => Promise<unknown>;
export type PrismaClientLike = {
  branch: { create(args: { data: { id: string; name: string }; select: { id: true } }): Promise<{ id: string }>; deleteMany: DeleteById };
  user: {
    create(args: {
      data: { branchId: string; fullName: string; email: string; passwordHash: string; passwordResetRequired: boolean; passwordChangedAt: null; passwordResetRequiredAt: null; passwordResetExpiresAt: null; role: UserRole; isActive: boolean };
      select: { id: true };
    }): Promise<{ id: string }>;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany: DeleteById;
  };
  customer: { create(args: { data: { branchId: string; fullName: string; phone: string; lineUserId?: string | null }; select: { id: true } }): Promise<{ id: string }>; deleteMany: DeleteById };
  serviceLocation: { create(args: { data: { customerId: string; label: string; addressLine1: string }; select: { id: true } }): Promise<{ id: string }>; deleteMany: DeleteById };
  job: { create(args: { data: { branchId: string; customerId: string; serviceLocationId: string; serviceType: string; scheduledStart: Date; status?: JobStatus }; select: { id: true } }): Promise<{ id: string }>; deleteMany: DeleteById };
  invoice: { create(args: { data: { jobId: string; invoiceNumber: string; status: InvoiceStatus; subtotal: number; taxAmount: number; total: number; issuedAt: Date; dueAt?: Date | null; paidAt?: Date | null }; select: { id: true; invoiceNumber: true } }): Promise<{ id: string; invoiceNumber: string }>; deleteMany: DeleteById };
  payment: { deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown> };
  auditLog: { deleteMany(args: { where: { OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }> } }): Promise<unknown> };
  jobPhoto: { deleteMany(args: { where: { jobId: { in: string[] } } }): Promise<unknown> };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};
