// RTE: Reset-required auth E2E fixture helpers.
// Boundary: test helper only; creates local/dev user fixtures when called by a safety-gated spec.
import { join } from 'node:path';
import { getRepoRoot } from './safety-gate';
import { hashPassword, type LoginCredentials, uniqueSuffix } from './self-contained-fixtures';

export type UserRole = 'OWNER' | 'DISPATCHER' | 'TECHNICIAN';

export type ResetFixture = {
  userId: string;
  email: string;
  temporaryPassword: string;
  newPassword: string;
  staleCookieHeader: string;
  staleCookieBrowserValue: string;
};

export type LoginFixture = {
  userId: string;
  email: string;
  password: string;
  role: Extract<UserRole, 'DISPATCHER' | 'TECHNICIAN'>;
};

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

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function isPlaceholderValue(value: string) {
  const trimmed = value.trim();
  return !trimmed || (trimmed.startsWith('<') && trimmed.endsWith('>'));
}

function isValidEmailValue(value: string) {
  return !isPlaceholderValue(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function readOptionalCredentials(
  primaryEmailName: string,
  fallbackEmailName: string,
  primaryPasswordName: string,
  fallbackPasswordName: string,
): LoginCredentials | null {
  const email = readEnv(primaryEmailName) || readEnv(fallbackEmailName);
  const password = readEnv(primaryPasswordName) || readEnv(fallbackPasswordName);

  if (!isValidEmailValue(email) || isPlaceholderValue(password)) {
    return null;
  }

  return { email, password };
}

export function readDispatcherEnvCredentials() {
  return readOptionalCredentials(
    'PLAYWRIGHT_AUTH_EMAIL',
    'AUTH_SEED_DISPATCHER_EMAIL',
    'PLAYWRIGHT_AUTH_PASSWORD',
    'AUTH_SEED_DISPATCHER_TEMP_PASSWORD',
  );
}

export function readTechnicianEnvCredentials() {
  return readOptionalCredentials(
    'PLAYWRIGHT_TECHNICIAN_AUTH_EMAIL',
    'AUTH_SEED_TECHNICIAN_EMAIL',
    'PLAYWRIGHT_TECHNICIAN_AUTH_PASSWORD',
    'AUTH_SEED_TECHNICIAN_TEMP_PASSWORD',
  );
}

export function buildUniqueResetFixtureIdentity() {
  const suffix = uniqueSuffix();

  return {
    email: `reset-owner-e2e-${suffix}@example.com`,
    temporaryPassword: `Tmp-${suffix}-Aa1!`,
    newPassword: `New-${suffix}-Bb2!`,
  };
}

export function buildUniqueLoginFixtureIdentity(prefix: 'reset-dispatcher-e2e' | 'reset-technician-e2e') {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Login-${suffix}-Aa1!`,
  };
}

function readPrismaUserRoles() {
  const prismaModulePath = join(getRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const prismaModule = require(prismaModulePath) as { UserRole?: Record<string, string> };

  return prismaModule.UserRole ?? {};
}

export function verifyRequiredRoleEnumValues() {
  const roles = readPrismaUserRoles();
  const requiredRoles: UserRole[] = ['OWNER', 'DISPATCHER', 'TECHNICIAN'];
  const missingRoles = requiredRoles.filter((role) => roles[role] !== role);

  if (missingRoles.length > 0) {
    return `role-enum-missing: ${missingRoles.join(', ')}`;
  }

  return null;
}

export async function createUserFixture(
  prisma: ResetUserPrismaLike,
  createdUserIds: string[],
  branchId: string,
  role: UserRole,
  email: string,
  password: string,
  fullName: string,
) {
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName,
      email,
      passwordHash,
      passwordResetRequired: false,
      passwordChangedAt: null,
      passwordResetRequiredAt: null,
      passwordResetExpiresAt: null,
      role,
      isActive: true,
    },
    select: { id: true, email: true },
  });

  createdUserIds.push(user.id);

  return user;
}
