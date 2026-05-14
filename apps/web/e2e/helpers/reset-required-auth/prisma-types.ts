// RTE: Minimal Prisma-like contracts for reset-required auth E2E fixtures.
// Boundary: test typing only; production Prisma schema remains authoritative.
import type { ResetAuditAction } from './constants';
import type { AuditLogRow, UserRole } from './types';

export type ResetUserPrismaLike = {
  user: {
    create(args: {
      data: {
        branchId: string;
        fullName: string;
        email: string;
        passwordHash: string;
        passwordResetRequired: boolean;
        passwordChangedAt: null;
        passwordResetRequiredAt: null;
        passwordResetExpiresAt: null;
        role: UserRole;
        isActive: boolean;
      };
      select: { id: true; email: true };
    }): Promise<{ id: string; email: string }>;
  };
};

export type PrismaTransaction = {
  user: {
    updateMany(args: {
      where: { id: string; passwordResetRequired?: boolean };
      data: {
        passwordResetRequired: boolean;
        passwordResetRequiredAt: Date;
        passwordResetExpiresAt: Date;
        passwordChangedAt: null;
      };
    }): Promise<{ count: number }>;
  };
};

export type PrismaClientLike = ResetUserPrismaLike & {
  branch: {
    findUnique(args: { where: { id: string }; select: { id: true } }): Promise<{ id: string } | null>;
  };
  user: ResetUserPrismaLike['user'] & {
    delete(args: { where: { id: string } }): Promise<unknown>;
    update(args: { where: { id: string }; data: { isActive: false } }): Promise<unknown>;
  };
  auditLog: {
    deleteMany(args: {
      where: {
        OR: Array<{ entityType: 'User'; entityId: string } | { userId: string }>;
      };
    }): Promise<unknown>;
    findMany(args: {
      where: {
        entityType: 'User';
        entityId: string;
        action: { in: ResetAuditAction[] };
      };
      select: {
        action: true;
        entityType: true;
        entityId: true;
        userId: true;
        metadataJson: true;
      };
      orderBy: { createdAt: 'asc' };
    }): Promise<AuditLogRow[]>;
  };
  $transaction<T>(callback: (transaction: PrismaTransaction) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};
