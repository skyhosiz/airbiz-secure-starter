// RTE: Minimal Prisma client shape used by invoices API auth E2E fixtures.
// Boundary: compile-time test fixture typing only.
type IdResult = { id: string };
type CreateIdArgs = { data: Record<string, unknown>; select: { id: true } };
type DeleteIdsArgs = { where: { id: { in: string[] } } };
type DeleteFieldIdsArgs = { where: Record<string, { in: string[] }> };

export type PrismaClientLike = {
  branch: {
    create(args: CreateIdArgs): Promise<IdResult>;
    deleteMany(args: DeleteIdsArgs): Promise<unknown>;
  };
  user: {
    create(args: CreateIdArgs): Promise<IdResult>;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany(args: DeleteIdsArgs): Promise<unknown>;
  };
  customer: {
    create(args: CreateIdArgs): Promise<IdResult>;
    deleteMany(args: DeleteIdsArgs): Promise<unknown>;
  };
  serviceLocation: {
    create(args: CreateIdArgs): Promise<IdResult>;
    deleteMany(args: DeleteIdsArgs): Promise<unknown>;
  };
  job: {
    create(args: CreateIdArgs): Promise<IdResult>;
    deleteMany(args: DeleteIdsArgs): Promise<unknown>;
  };
  invoice: {
    create(args: CreateIdArgs): Promise<IdResult>;
    deleteMany(args: DeleteIdsArgs): Promise<unknown>;
  };
  payment: {
    create(args: CreateIdArgs): Promise<IdResult>;
    deleteMany(args: DeleteIdsArgs): Promise<unknown>;
  };
  auditLog: {
    deleteMany(args: {
      where: {
        OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }>;
      };
    }): Promise<unknown>;
  };
  notificationEvent: {
    deleteMany(args: DeleteFieldIdsArgs): Promise<unknown>;
  };
  jobPhoto: {
    deleteMany(args: DeleteFieldIdsArgs): Promise<unknown>;
  };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};
