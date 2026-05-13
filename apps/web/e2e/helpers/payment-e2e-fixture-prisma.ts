// RTE: Minimal Prisma client shape used by shared payment E2E fixture helpers.
// Boundary: type-only test fixture contract; no runtime behavior.
import type {
  PaymentFixturePaymentIntentStatus,
  PaymentFixturePaymentStatus,
  PaymentFixtureUserRole,
} from './payment-e2e-fixture-types';

type CreateArgs = { data: Record<string, unknown>; select: Record<string, unknown> };
type DeleteManyArgs = { where: unknown };
type DeleteDelegate = { deleteMany(args: DeleteManyArgs): Promise<unknown> };
type CreateDelegate<TResult> = DeleteDelegate & { create(args: CreateArgs): Promise<TResult> };

export type PaymentFixturePrismaClientLike = {
  branch: CreateDelegate<{ id: string }>;
  user: CreateDelegate<{ id: string }> & {
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
  };
  customer: CreateDelegate<{ id: string }>;
  serviceLocation: CreateDelegate<{ id: string }>;
  job: CreateDelegate<{ id: string }>;
  invoice: CreateDelegate<{ id: string; invoiceNumber: string; jobId?: string }>;
  payment: DeleteDelegate & {
    create(args: {
      data: {
        invoiceId: string;
        method: string;
        status: PaymentFixturePaymentStatus | string;
        amount: number;
        reference: string;
        slipObjectKey?: string;
        submittedAt: Date;
        paidAt: Date;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    findMany?(args: { where: { invoiceId: { in: string[] } }; select: { id: true } }): Promise<Array<{ id: string }>>;
    findFirst?(args: unknown): Promise<{ id: string; slipObjectKey: string | null; status: string } | null>;
    findUnique?(args: unknown): Promise<{ status: PaymentFixturePaymentStatus } | null>;
  };
  paymentIntent?: DeleteDelegate & {
    create(args: {
      data: {
        branchId: string;
        invoiceId: string;
        expectedAmount: number;
        currency: 'THB';
        status: PaymentFixturePaymentIntentStatus;
        reference: string;
        expiresAt: Date;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
  };
  auditLog?: DeleteDelegate;
  jobPhoto?: DeleteDelegate;
  notificationEvent?: DeleteDelegate;
  $transaction<T>(callback: (transaction: PaymentFixturePrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};

export type PaymentFixtureCreateUserData = {
  branchId: string;
  fullName: string;
  email: string;
  passwordHash: string;
  passwordResetRequired: boolean;
  passwordChangedAt: null;
  passwordResetRequiredAt: null;
  passwordResetExpiresAt: null;
  role: PaymentFixtureUserRole;
  isActive: boolean;
};
