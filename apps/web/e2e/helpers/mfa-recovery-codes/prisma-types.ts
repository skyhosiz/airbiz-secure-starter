// RTE: Prisma-like types for MFA recovery code E2E fixtures.
// Boundary: test-only local/dev DB contract.
import type { UserRole } from './types';

export type PrismaClientLike = {
  branch: {
    create(args: { data: { id: string; name: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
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
    updateMany(args: {
      where: { id: string; passwordResetRequired?: boolean };
      data: {
        passwordResetRequired: boolean;
        passwordResetRequiredAt: Date;
        passwordResetExpiresAt: Date;
        passwordChangedAt: null;
      };
    }): Promise<{ count: number }>;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  mfaRecoveryCode: {
    findMany(args: {
      where: { userId: string };
      select: { codeHash: true; usedAt: true };
      orderBy?: { createdAt: 'asc' };
    }): Promise<Array<{ codeHash: string; usedAt: Date | null }>>;
    deleteMany(args: { where: { userId: { in: string[] } } }): Promise<unknown>;
  };
  auditLog: {
    deleteMany(args: {
      where: { OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }> };
    }): Promise<unknown>;
  };
  $disconnect(): Promise<void>;
};
