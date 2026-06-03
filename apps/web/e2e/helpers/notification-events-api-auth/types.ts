// RTE: Contracts for notification events read API E2E fixtures.
// Boundary: compile-time test contracts only; no app behavior.
import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'OWNER' | 'ADMIN' | 'TECHNICIAN' | 'ACCOUNTANT';
export type NotificationEventType =
  | 'PAYMENT_SLIP_SUBMITTED'
  | 'PAYMENT_VERIFIED'
  | 'PAYMENT_REJECTED'
  | 'PAYMENT_LINK_CREATED'
  | 'PAYMENT_LINK_REVOKED';
export type NotificationEventStatus = 'PENDING' | 'PROCESSED' | 'CANCELLED' | 'FAILED';
export type EventFixture = { id: string; status: NotificationEventStatus; type: NotificationEventType };
export type EventApiRow = {
  id: string;
  type: NotificationEventType;
  entityType: string;
  entityId: string;
  status: NotificationEventStatus;
  createdAt: string;
  updatedAt: string;
  processedAt: string | null;
  errorMessage: string | null;
  createdByUserId: string | null;
};
export type EventApiResponse = { events: EventApiRow[]; limit: number };
export type SetupState = {
  blocker: string | null;
  cleanup: string;
  ownerCredentials: LoginCredentials | null;
  adminCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  accountantCredentials: LoginCredentials | null;
  branchAEvent: EventFixture | null;
  branchAOldEvent: EventFixture | null;
  branchBEvent: EventFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdEventIds: string[];
};
type DeleteManyArgs = { where: unknown };
type DeleteDelegate = { deleteMany(args: DeleteManyArgs): Promise<unknown> };
export type PrismaClientLike = {
  branch: DeleteDelegate & {
    create(args: { data: { id: string; name: string }; select: { id: true } }): Promise<{ id: string }>;
  };
  user: DeleteDelegate & {
    create(args: {
      data: {
        branchId: string;
        fullName: string;
        email: string;
        passwordHash: string;
        passwordResetRequired: false;
        passwordChangedAt: null;
        passwordResetRequiredAt: null;
        passwordResetExpiresAt: null;
        role: UserRole;
        isActive: true;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
  };
  notificationEvent: DeleteDelegate & {
    create(args: {
      data: {
        branchId: string;
        type: NotificationEventType;
        entityType: string;
        entityId: string;
        status: NotificationEventStatus;
        dedupeKey: string;
        payloadJson: Record<string, unknown>;
        createdAt: Date;
        updatedAt: Date;
        errorMessage?: string | null;
        createdByUserId?: string | null;
      };
      select: { id: true; status: true; type: true };
    }): Promise<EventFixture>;
    findMany(args: {
      where: { id: { in: string[] } };
      select: { id: true; status: true; type: true };
    }): Promise<EventFixture[]>;
  };
  auditLog: { deleteMany(args: { where: { OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }> } }): Promise<unknown> };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};
