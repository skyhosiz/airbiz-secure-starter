// RTE: Implements API auth identity lookup and password verification for login/session endpoints.
// Boundary: auth service logic only; does not set cookies, guard product routes, or expose password hashes.
import { Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { hashPassword, verifyPasswordHash } from './password-hash';
import { consumeRequiredResetAttempt } from './reset-completion-rate-limit';
import { validateRequiredResetPassword } from './reset-password-policy';
import { ResetRequiredAuditService } from './reset-required-audit.service';

export type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  branchId: string;
};

type ResetRequiredRole = Extract<UserRole, 'OWNER' | 'ADMIN'>;

export type LoginResult =
  | {
      type: 'authenticated';
      identity: AuthIdentity;
    }
  | {
      type: 'resetRequired';
      email: string;
      role: ResetRequiredRole;
      passwordResetExpiresAt: Date;
    }
  | {
      type: 'resetUnavailable';
    };

export type SessionIdentityResult =
  | {
      type: 'authenticated';
      identity: AuthIdentity;
    }
  | {
      type: 'resetRequired';
    };

const AUTH_IDENTITY_SELECT = {
  id: true,
  email: true,
  fullName: true,
  role: true,
  branchId: true,
} as const;

const RESET_REQUIRED_LOGIN_ROLES = new Set<UserRole>([UserRole.OWNER, UserRole.ADMIN]);
const RESET_COMPLETION_FAILURE = 'Unable to complete password reset.';

function isResetRequiredLoginRole(role: UserRole): role is ResetRequiredRole {
  return RESET_REQUIRED_LOGIN_ROLES.has(role);
}

function toAuthIdentity(user: AuthIdentity): AuthIdentity {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    branchId: user.branchId,
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly resetRequiredAudit: ResetRequiredAuditService,
  ) {}

  normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  async validateLogin(email: string, password: string): Promise<LoginResult | null> {
    const normalizedEmail = this.normalizeEmail(email);
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        ...AUTH_IDENTITY_SELECT,
        passwordHash: true,
        isActive: true,
        passwordResetRequired: true,
        passwordResetExpiresAt: true,
      },
    });

    if (!user?.isActive) {
      return null;
    }

    const isPasswordValid = await verifyPasswordHash(password, user.passwordHash);

    if (!isPasswordValid) {
      return null;
    }

    if (isResetRequiredLoginRole(user.role) && user.passwordResetRequired) {
      const now = new Date();
      const passwordResetExpiresAt = user.passwordResetExpiresAt;
      const resetExpired = !passwordResetExpiresAt || passwordResetExpiresAt <= now;
      await this.resetRequiredAudit.recordLoginChallenge({
        userId: user.id,
        role: user.role,
        resetExpired,
      });

      if (resetExpired) {
        await this.resetRequiredAudit.recordFailed({
          userId: user.id,
          role: user.role,
          reason: 'expired',
          resetExpired: true,
        });
        return { type: 'resetUnavailable' };
      }

      return {
        type: 'resetRequired',
        email: user.email,
        role: user.role,
        passwordResetExpiresAt,
      };
    }

    return {
      type: 'authenticated',
      identity: toAuthIdentity(user),
    };
  }

  async findActiveSessionIdentity(userId: string): Promise<SessionIdentityResult | null> {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, isActive: true },
      select: {
        ...AUTH_IDENTITY_SELECT,
        passwordResetRequired: true,
      },
    });

    if (!user) {
      return null;
    }

    if (isResetRequiredLoginRole(user.role) && user.passwordResetRequired) {
      return { type: 'resetRequired' };
    }

    return {
      type: 'authenticated',
      identity: toAuthIdentity(user),
    };
  }

  async completeRequiredPasswordReset(email: string, currentPassword: string, newPassword: string) {
    const normalizedEmail = this.normalizeEmail(email);

    if (!consumeRequiredResetAttempt(normalizedEmail)) {
      return { ok: false, message: RESET_COMPLETION_FAILURE };
    }

    const policyErrors = validateRequiredResetPassword(currentPassword, newPassword);

    if (policyErrors.length > 0) {
      return { ok: false, message: policyErrors };
    }

    const now = new Date();
    const user = await this.prisma.user.findFirst({
      where: {
        email: normalizedEmail,
        isActive: true,
        role: { in: [UserRole.OWNER, UserRole.ADMIN] },
        passwordResetRequired: true,
        passwordResetExpiresAt: { gt: now },
      },
      select: {
        id: true,
        role: true,
        passwordHash: true,
      },
    });

    if (!user) {
      return { ok: false, message: RESET_COMPLETION_FAILURE };
    }

    const isCurrentPasswordValid = await verifyPasswordHash(currentPassword, user.passwordHash);

    if (!isCurrentPasswordValid) {
      await this.resetRequiredAudit.recordFailed({
        userId: user.id,
        role: user.role,
        reason: 'invalid_or_unknown',
      });
      return { ok: false, message: RESET_COMPLETION_FAILURE };
    }

    const newPasswordHash = await hashPassword(newPassword);
    const updated = await this.prisma.user.updateMany({
      where: {
        id: user.id,
        passwordResetRequired: true,
        passwordResetExpiresAt: { gt: new Date() },
      },
      data: {
        passwordHash: newPasswordHash,
        passwordResetRequired: false,
        passwordChangedAt: new Date(),
        passwordResetExpiresAt: null,
      },
    });

    if (updated.count !== 1) {
      return { ok: false, message: RESET_COMPLETION_FAILURE };
    }

    await this.resetRequiredAudit.recordCompleted({
      userId: user.id,
      role: user.role,
    });

    return { ok: true, message: 'Password reset complete. Please log in again.' };
  }
}
