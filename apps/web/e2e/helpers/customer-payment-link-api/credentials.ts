import { expect } from '@playwright/test';
import { hashPassword, type LoginCredentials } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';
import type { SetupState, UserRole } from './types';

export function buildCredentials(role: string, suffix: string): LoginCredentials {
  return {
    email: `${role.toLowerCase()}-customer-pay-link-${suffix}@example.com`,
    password: `CustomerPayLink-${role}-${suffix}-Aa1!`,
  };
}

export function getCredentials(credentials: SetupState['credentials'], role: UserRole | 'BRANCH_B_ACCOUNTANT') {
  const selected = credentials[role];
  expect(selected, `${role} credentials should be created`).toBeTruthy();
  return selected as LoginCredentials;
}

export async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `E2E ${role} Customer Pay Link`,
      email: credentials.email,
      passwordHash: await hashPassword(credentials.password),
      passwordResetRequired: false,
      passwordChangedAt: null,
      passwordResetRequiredAt: null,
      passwordResetExpiresAt: null,
      role,
      isActive: true,
    },
    select: { id: true },
  });

  setupState.createdUserIds.push(user.id);
}
