// RTE: Writes audit rows for the required owner/admin password reset flow.
// Boundary: auth-scoped AuditLog writer only; uses PrismaService DI and never records passwords, emails, cookies, headers, or request bodies.
import { Injectable } from '@nestjs/common';
import { Prisma, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export const RESET_REQUIRED_AUDIT_ACTIONS = {
  loginChallenge: 'PASSWORD_RESET_REQUIRED_LOGIN_CHALLENGE',
  completed: 'PASSWORD_RESET_COMPLETED',
  failed: 'PASSWORD_RESET_FAILED',
} as const;

type ResetRequiredAuditAction = (typeof RESET_REQUIRED_AUDIT_ACTIONS)[keyof typeof RESET_REQUIRED_AUDIT_ACTIONS];
type ResetRequiredFailureReason = 'expired' | 'invalid_or_unknown' | 'validation_failed';

type TargetUserInput = {
  userId: string;
  role: UserRole;
};

type LoginChallengeInput = TargetUserInput & {
  resetExpired: boolean;
};

type FailedInput = TargetUserInput & {
  reason: ResetRequiredFailureReason;
  resetExpired?: boolean;
};

@Injectable()
export class ResetRequiredAuditService {
  constructor(private readonly prisma: PrismaService) {}

  async recordLoginChallenge(input: LoginChallengeInput) {
    await this.writeAudit(
      RESET_REQUIRED_AUDIT_ACTIONS.loginChallenge,
      input.userId,
      {
        role: input.role,
        resetRequired: true,
        resetExpired: input.resetExpired,
      },
    );
  }

  async recordCompleted(input: TargetUserInput) {
    await this.writeAudit(
      RESET_REQUIRED_AUDIT_ACTIONS.completed,
      input.userId,
      {
        role: input.role,
        resetRequiredCleared: true,
      },
    );
  }

  async recordFailed(input: FailedInput) {
    await this.writeAudit(
      RESET_REQUIRED_AUDIT_ACTIONS.failed,
      input.userId,
      {
        reason: input.reason,
        role: input.role,
        ...(input.resetExpired !== undefined ? { resetExpired: input.resetExpired } : {}),
      },
    );
  }

  private async writeAudit(action: ResetRequiredAuditAction, entityId: string, metadataJson: Prisma.InputJsonObject) {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: null,
          action,
          entityType: 'User',
          entityId,
          metadataJson,
          ipAddress: null,
          userAgent: null,
        },
      });
    } catch {
      // Best-effort audit logging must not change auth/reset responses or expose sensitive failure details.
    }
  }
}
