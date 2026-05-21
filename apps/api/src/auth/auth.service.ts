// RTE: Implements API auth identity lookup and password verification for login/session endpoints.
// Boundary: auth service logic only; does not set cookies, guard product routes, or expose password hashes.
import { Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { hashPassword, verifyPasswordHash } from './password-hash';
import {
  clearMfaEnableAttempts,
  clearMfaLoginAttempts,
  clearMfaRecoveryLoginAttempts,
  consumeMfaEnableAttempt,
  consumeMfaLoginAttempt,
  consumeMfaRecoveryLoginAttempt,
} from './mfa-login-rate-limit';
import { MfaRecoveryCodesService } from './mfa-recovery-codes.service';
import { consumeRequiredResetAttempt } from './reset-completion-rate-limit';
import { validateRequiredResetPassword } from './reset-password-policy';
import { ResetRequiredAuditService } from './reset-required-audit.service';
import { TotpMfaService } from './totp-mfa.service';

export type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  branchId: string;
  mfaEnabled: boolean;
};

type ResetRequiredRole = Extract<UserRole, 'OWNER' | 'ADMIN'>;

export type LoginResult =
  | {
      type: 'authenticated';
      identity: AuthIdentity;
      sessionVersion: number;
    }
  | {
      type: 'resetRequired';
      email: string;
      role: ResetRequiredRole;
      passwordResetExpiresAt: Date;
    }
  | {
      type: 'resetUnavailable';
    }
  | {
      type: 'mfaRequired';
      email: string;
      role: ResetRequiredRole;
    }
  | {
      type: 'mfaUnavailable';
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
  mfaEnabled: true,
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
    mfaEnabled: user.mfaEnabled,
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly resetRequiredAudit: ResetRequiredAuditService,
    private readonly totpMfa: TotpMfaService,
    private readonly mfaRecoveryCodes: MfaRecoveryCodesService,
  ) {}

  normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  async validateLogin(
    email: string,
    password: string,
    totpCode?: string,
    recoveryCode?: string,
  ): Promise<LoginResult | null> {
    const normalizedEmail = this.normalizeEmail(email);
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: {
        ...AUTH_IDENTITY_SELECT,
        passwordHash: true,
        isActive: true,
        passwordResetRequired: true,
        passwordResetExpiresAt: true,
        sessionVersion: true,
        mfaEnabled: true,
        mfaTotpSecretEncrypted: true,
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

    if (isResetRequiredLoginRole(user.role) && user.mfaEnabled) {
      if (!user.mfaTotpSecretEncrypted) {
        return { type: 'mfaUnavailable' };
      }

      const hasTotpCode = Boolean(totpCode?.trim());
      const hasRecoveryCode = Boolean(recoveryCode?.trim());

      if (!hasTotpCode && !hasRecoveryCode) {
        return {
          type: 'mfaRequired',
          email: user.email,
          role: user.role,
        };
      }

      if (hasTotpCode && hasRecoveryCode) {
        return { type: 'mfaUnavailable' };
      }

      if (hasTotpCode) {
        if (!consumeMfaLoginAttempt(user.id)) {
          return { type: 'mfaUnavailable' };
        }

        const isTotpValid = await this.totpMfa.verifyEncryptedSecret(user.mfaTotpSecretEncrypted, totpCode ?? '');

        if (!isTotpValid) {
          return { type: 'mfaUnavailable' };
        }

        clearMfaLoginAttempts(user.id);
        clearMfaRecoveryLoginAttempts(user.id);
      }

      if (hasRecoveryCode) {
        if (!consumeMfaRecoveryLoginAttempt(user.id)) {
          return { type: 'mfaUnavailable' };
        }

        const isRecoveryCodeValid = await this.mfaRecoveryCodes.consumeValidCode(user.id, recoveryCode ?? '');

        if (!isRecoveryCodeValid) {
          return { type: 'mfaUnavailable' };
        }

        clearMfaLoginAttempts(user.id);
        clearMfaRecoveryLoginAttempts(user.id);
      }
    }

    return {
      type: 'authenticated',
      identity: toAuthIdentity(user),
      sessionVersion: user.sessionVersion,
    };
  }

  createTotpMfaSetup(identity: AuthIdentity) {
    if (!isResetRequiredLoginRole(identity.role)) {
      return null;
    }

    return this.totpMfa.createSetup(identity.email);
  }

  async enableTotpMfa(userId: string, secret: string, totpCode: string) {
    if (!consumeMfaEnableAttempt(userId)) {
      return { ok: false };
    }

    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        isActive: true,
        role: { in: [UserRole.OWNER, UserRole.ADMIN] },
        passwordResetRequired: false,
      },
      select: {
        id: true,
        mfaEnabled: true,
        mfaTotpSecretEncrypted: true,
      },
    });

    if (!user || user.mfaEnabled || user.mfaTotpSecretEncrypted) {
      return { ok: false };
    }

    const isTotpValid = await this.totpMfa.verifySecret(secret, totpCode);

    if (!isTotpValid) {
      return { ok: false };
    }

    const encryptedSecret = this.totpMfa.encryptSecret(secret);
    const now = new Date();
    const updated = await this.prisma.user.updateMany({
      where: {
        id: user.id,
        isActive: true,
        mfaEnabled: false,
        mfaTotpSecretEncrypted: null,
      },
      data: {
        mfaEnabled: true,
        mfaTotpSecretEncrypted: encryptedSecret,
        mfaTotpVerifiedAt: now,
      },
    });

    if (updated.count !== 1) {
      return { ok: false };
    }

    clearMfaEnableAttempts(user.id);
    return { ok: true };
  }

  async generateMfaRecoveryCodes(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        isActive: true,
        role: { in: [UserRole.OWNER, UserRole.ADMIN] },
        passwordResetRequired: false,
        mfaEnabled: true,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      return null;
    }

    return this.mfaRecoveryCodes.generateForUser(user.id);
  }

  async getMfaRecoveryCodeStatus(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        isActive: true,
        role: { in: [UserRole.OWNER, UserRole.ADMIN] },
        passwordResetRequired: false,
        mfaEnabled: true,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      return null;
    }

    return {
      unusedCount: await this.mfaRecoveryCodes.getUnusedCount(user.id),
    };
  }

  async findActiveSessionIdentity(userId: string, sessionVersion: number): Promise<SessionIdentityResult | null> {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, isActive: true, sessionVersion },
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

  async revokeSession(userId: string, sessionVersion: number) {
    await this.prisma.user.updateMany({
      where: { id: userId, isActive: true, sessionVersion },
      data: { sessionVersion: { increment: 1 } },
    });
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
        sessionVersion: { increment: 1 },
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
