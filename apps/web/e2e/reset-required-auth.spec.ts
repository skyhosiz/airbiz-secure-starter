// RTE: Verifies the reset-required owner/admin auth contract added for bootstrap password recovery.
// Boundary: E2E auth/reset behavior only; creates safety-gated local/dev fixtures and must not touch shared users.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { randomBytes } from 'node:crypto';
import { expect, test, type APIRequestContext } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { getApiURL } from './helpers/auth';

test.describe.configure({ mode: 'serial' });

const AUTH_COOKIE_NAME = 'airbiz_session';
const RESET_OWNER_BRANCH_ID = 'dev-test-branch';
const RESET_EXPIRES_MS = 60 * 60 * 1000;
const RESET_AUDIT_ACTIONS = {
  loginChallenge: 'PASSWORD_RESET_REQUIRED_LOGIN_CHALLENGE',
  completed: 'PASSWORD_RESET_COMPLETED',
  failed: 'PASSWORD_RESET_FAILED',
} as const;
const RESET_AUDIT_ACTION_LIST = Object.values(RESET_AUDIT_ACTIONS);
const FORBIDDEN_AUDIT_KEY_PARTS = [
  'email',
  'currentpassword',
  'newpassword',
  'password',
  'passwordhash',
  'cookie',
  'session',
  'token',
  'header',
  'requestbody',
  'body',
] as const;

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260507093000_add_mfa_recovery_codes/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/auth/auth.controller.ts',
  'apps/api/src/auth/auth.service.ts',
  'apps/api/src/auth/mfa-login-rate-limit.ts',
  'apps/api/src/auth/mfa-recovery-code-hash.ts',
  'apps/api/src/auth/mfa-recovery-codes.service.ts',
  'apps/web/next.config.mjs',
  'apps/web/app/login/LoginForm.tsx',
  'apps/web/app/settings/security/page.tsx',
  'apps/web/app/settings/security/MfaSetupCard.tsx',
  'apps/web/app/settings/security/MfaRecoveryCodesCard.tsx',
  'apps/web/app/styles.css',
  'apps/web/app/styles/features/security.css',
  'apps/web/e2e/helpers/auth.ts',
  'apps/web/e2e/helpers/test-fixtures.ts',
  'apps/web/e2e/mfa-recovery-codes.spec.ts',
  'apps/web/e2e/jobs-api-auth.spec.ts',
  'apps/web/e2e/mfa-setup-ui.spec.ts',
  'apps/web/e2e/mfa-totp-auth.spec.ts',
  'apps/web/e2e/reset-required-auth.spec.ts',
  'apps/web/e2e/technician-api-auth.spec.ts',
  'apps/web/e2e/technician-route-auth.spec.ts',
  'apps/web/e2e/technician-status.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

type ResetRequiredPayload = {
  resetRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
  passwordResetExpiresAt: string;
};

type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  branchId: string;
};

type UserRole = 'OWNER' | 'DISPATCHER' | 'TECHNICIAN';

type ResetFixture = {
  userId: string;
  email: string;
  temporaryPassword: string;
  newPassword: string;
  staleCookieHeader: string;
  staleCookieBrowserValue: string;
};

type LoginFixture = {
  userId: string;
  email: string;
  password: string;
  role: Extract<UserRole, 'DISPATCHER' | 'TECHNICIAN'>;
};

type LoginCredentials = {
  email: string;
  password: string;
};

type ResetAuditAction = (typeof RESET_AUDIT_ACTIONS)[keyof typeof RESET_AUDIT_ACTIONS];

type AuditLogRow = {
  action: string;
  entityType: string;
  entityId: string;
  userId: string | null;
  metadataJson: unknown;
};

type SetupState = {
  resetFixture: ResetFixture | null;
  dispatcherFixture: LoginFixture | null;
  technicianFixture: LoginFixture | null;
  blocker: string | null;
  cleanup: string;
  residue: string;
  createdUserIds: string[];
};

type PrismaTransaction = {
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

type PrismaClientLike = {
  branch: {
    findUnique(args: { where: { id: string }; select: { id: true } }): Promise<{ id: string } | null>;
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

const setupState: SetupState = {
  resetFixture: null,
  dispatcherFixture: null,
  technicianFixture: null,
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  createdUserIds: [],
};

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[reset-required-auth] skipped: ${reason}`);
}

function findRepoRoot() {
  let current = process.cwd();

  for (let index = 0; index < 8; index += 1) {
    if (
      existsSync(join(current, '.git')) ||
      (existsSync(join(current, 'pnpm-workspace.yaml')) && existsSync(join(current, 'apps')))
    ) {
      return current;
    }

    const parent = dirname(current);

    if (parent === current) {
      break;
    }

    current = parent;
  }

  return process.cwd();
}

function normalizeGitStatusPath(pathValue: string) {
  return pathValue.replace(/\\/g, '/').replace(/^"\s*/, '').replace(/"\s*$/, '');
}

function isIgnoredGeneratedPath(pathValue: string) {
  return (
    pathValue === 'apps/api/tsconfig.tsbuildinfo' ||
    pathValue === 'apps/web/tsconfig.tsbuildinfo' ||
    pathValue === 'apps/web/test-results/.last-run.json' ||
    pathValue.startsWith('apps/web/test-results/')
  );
}

function parseGitStatusPath(line: string) {
  const renamedPath = line.includes(' -> ') ? line.split(' -> ').at(-1) ?? line : line;

  if (renamedPath.length >= 4 && renamedPath[2] === ' ') {
    return renamedPath.slice(3);
  }

  return renamedPath.slice(2).trimStart();
}

function getGitStatusPaths() {
  const repoRoot = findRepoRoot();

  let output = '';
  try {
    output = execFileSync('git', ['status', '--short'], {
      cwd: repoRoot,
      encoding: 'utf8',
    }).trimEnd();
  } catch {
    return ['git-status-unavailable'];
  }

  if (!output.trim()) {
    return [];
  }

  return output
    .split(/\r?\n/)
    .map((line) => {
      const rawPath = normalizeGitStatusPath(parseGitStatusPath(line));
      const repoRelativePath = normalizeGitStatusPath(relative(repoRoot, join(repoRoot, rawPath)));

      return repoRelativePath && !repoRelativePath.startsWith('..') ? repoRelativePath : rawPath;
    })
    .filter(Boolean);
}

function getDisallowedGitStatusPaths() {
  return getGitStatusPaths().filter(
    (pathValue) => !ALLOWED_DIRTY_PATHS.has(pathValue) && !isIgnoredGeneratedPath(pathValue),
  );
}

function createPrismaClient(): PrismaClientLike {
  const prismaModulePath = join(findRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const prismaModule = require(prismaModulePath) as { PrismaClient: new () => PrismaClientLike };

  return new prismaModule.PrismaClient();
}

async function readResetAuditRows(userId: string) {
  const prisma = createPrismaClient();

  try {
    return await prisma.auditLog.findMany({
      where: {
        entityType: 'User',
        entityId: userId,
        action: { in: RESET_AUDIT_ACTION_LIST },
      },
      select: {
        action: true,
        entityType: true,
        entityId: true,
        userId: true,
        metadataJson: true,
      },
      orderBy: { createdAt: 'asc' },
    });
  } finally {
    await prisma.$disconnect();
  }
}

function readPrismaUserRoles() {
  const prismaModulePath = join(findRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const prismaModule = require(prismaModulePath) as { UserRole?: Record<string, string> };

  return prismaModule.UserRole ?? {};
}

function hasLocalDevDatabaseUrl() {
  const databaseUrl = readEnv('DATABASE_URL');

  if (!databaseUrl) {
    return false;
  }

  const lowerDatabaseUrl = databaseUrl.toLowerCase();

  return (
    lowerDatabaseUrl.includes('localhost') ||
    lowerDatabaseUrl.includes('127.0.0.1') ||
    lowerDatabaseUrl.includes('host.docker.internal') ||
    lowerDatabaseUrl.includes('dev') ||
    lowerDatabaseUrl.includes('test')
  );
}

function isPlaceholderValue(value: string) {
  const trimmed = value.trim();
  return !trimmed || (trimmed.startsWith('<') && trimmed.endsWith('>'));
}

function isValidEmailValue(value: string) {
  return !isPlaceholderValue(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function readOptionalCredentials(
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

function readDispatcherEnvCredentials() {
  return readOptionalCredentials(
    'PLAYWRIGHT_AUTH_EMAIL',
    'AUTH_SEED_DISPATCHER_EMAIL',
    'PLAYWRIGHT_AUTH_PASSWORD',
    'AUTH_SEED_DISPATCHER_TEMP_PASSWORD',
  );
}

function readTechnicianEnvCredentials() {
  return readOptionalCredentials(
    'PLAYWRIGHT_TECHNICIAN_AUTH_EMAIL',
    'AUTH_SEED_TECHNICIAN_EMAIL',
    'PLAYWRIGHT_TECHNICIAN_AUTH_PASSWORD',
    'AUTH_SEED_TECHNICIAN_TEMP_PASSWORD',
  );
}

async function endpointReachable(url: string) {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false;
  }
}

async function assertFixtureSafetyGate() {
  const disallowedPaths = getDisallowedGitStatusPaths();

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  if (!readEnv('DATABASE_URL')) {
    return 'database-url-missing';
  }

  if (readEnv('NODE_ENV') === 'production') {
    return 'node-env-production';
  }

  if (!hasLocalDevDatabaseUrl()) {
    return 'db-confidence-low';
  }

  if (!(await endpointReachable(`${getApiURL()}/health`))) {
    return 'api-health-unreachable';
  }

  const webURL = readEnv('PLAYWRIGHT_BASE_URL') || 'http://localhost:3000';
  if (!(await endpointReachable(`${webURL}/login`))) {
    return 'web-login-unreachable';
  }

  return null;
}

async function hashPassword(password: string) {
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  if (!passwordHash.startsWith('$argon2id$')) {
    throw new Error('password hash unavailable');
  }

  return passwordHash;
}

function buildUniqueResetFixtureIdentity() {
  const suffix = `${Date.now()}-${randomBytes(6).toString('hex')}`;

  return {
    email: `reset-owner-e2e-${suffix}@example.com`,
    temporaryPassword: `Tmp-${suffix}-Aa1!`,
    newPassword: `New-${suffix}-Bb2!`,
  };
}

function buildUniqueLoginFixtureIdentity(prefix: 'reset-dispatcher-e2e' | 'reset-technician-e2e') {
  const suffix = `${Date.now()}-${randomBytes(6).toString('hex')}`;

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Login-${suffix}-Aa1!`,
  };
}

function isAuthIdentity(value: unknown): value is AuthIdentity {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const identity = value as Partial<AuthIdentity>;
  return (
    typeof identity.id === 'string' &&
    typeof identity.email === 'string' &&
    typeof identity.fullName === 'string' &&
    typeof identity.role === 'string' &&
    typeof identity.branchId === 'string'
  );
}

function parseAuthSetCookie(setCookieHeaders: string[]) {
  const authCookie = setCookieHeaders.find((header) => header.startsWith(`${AUTH_COOKIE_NAME}=`));

  if (!authCookie) {
    throw new Error('login did not return auth cookie');
  }

  const cookiePair = authCookie.split(';')[0];
  const separatorIndex = cookiePair.indexOf('=');

  if (separatorIndex <= 0) {
    throw new Error('login returned malformed auth cookie');
  }

  const encodedValue = cookiePair.slice(separatorIndex + 1);

  return {
    staleCookieHeader: cookiePair,
    staleCookieBrowserValue: decodeURIComponent(encodedValue),
  };
}

function isResetRequiredPayload(value: unknown): value is ResetRequiredPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<ResetRequiredPayload>;
  return (
    payload.resetRequired === true &&
    typeof payload.email === 'string' &&
    (payload.role === 'OWNER' || payload.role === 'ADMIN') &&
    typeof payload.passwordResetExpiresAt === 'string'
  );
}

function requireAuditRow(rows: AuditLogRow[], action: ResetAuditAction) {
  const row = rows.find((candidate) => candidate.action === action);

  if (!row) {
    throw new Error(`missing reset audit action: ${action}`);
  }

  return row;
}

function requireAuditMetadata(row: AuditLogRow) {
  expect(row.metadataJson, `${row.action} metadata should exist`).toBeTruthy();
  expect(Array.isArray(row.metadataJson), `${row.action} metadata should not be an array`).toBeFalsy();
  expect(typeof row.metadataJson, `${row.action} metadata should be an object`).toBe('object');

  return row.metadataJson as Record<string, unknown>;
}

function collectMetadataKeys(value: unknown): string[] {
  if (!value || typeof value !== 'object') {
    return [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((entry) => collectMetadataKeys(entry));
  }

  return Object.entries(value as Record<string, unknown>).flatMap(([key, nestedValue]) => [
    key,
    ...collectMetadataKeys(nestedValue),
  ]);
}

function expectWhitelistOnlyMetadata(metadata: Record<string, unknown>, expectedKeys: string[]) {
  expect(Object.keys(metadata).sort()).toEqual([...expectedKeys].sort());
}

function expectSafeAuditMetadata(metadata: Record<string, unknown>, fixture: ResetFixture) {
  const metadataText = JSON.stringify(metadata).toLowerCase();
  const metadataKeys = collectMetadataKeys(metadata).map((key) => key.toLowerCase().replace(/[^a-z0-9]/g, ''));

  expect(metadataText.includes(fixture.email.toLowerCase()), 'audit metadata must not contain full email').toBeFalsy();
  expect(
    metadataText.includes(fixture.temporaryPassword.toLowerCase()),
    'audit metadata must not contain current/temp password',
  ).toBeFalsy();
  expect(metadataText.includes(fixture.newPassword.toLowerCase()), 'audit metadata must not contain new password').toBeFalsy();

  for (const keyPart of FORBIDDEN_AUDIT_KEY_PARTS) {
    expect(
      metadataKeys.some((key) => key.includes(keyPart)),
      `audit metadata must not contain key part ${keyPart}`,
    ).toBeFalsy();
  }
}

function expectResetAuditRow(row: AuditLogRow, fixture: ResetFixture) {
  expect(row.entityType).toBe('User');
  expect(row.entityId).toBe(fixture.userId);
  expect(row.userId).toBeNull();
}

function isAuthCookieClearHeader(header: string) {
  const lowerHeader = header.toLowerCase();

  return (
    lowerHeader.startsWith(`${AUTH_COOKIE_NAME}=`) &&
    (lowerHeader.includes('max-age=0') || lowerHeader.includes('expires=thu, 01 jan 1970'))
  );
}

function isNormalAuthCookieSetHeader(header: string) {
  return header.startsWith(`${AUTH_COOKIE_NAME}=`) && !isAuthCookieClearHeader(header);
}

function expectAuthCookieCleared(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isAuthCookieClearHeader(header)),
    `${context} should clear ${AUTH_COOKIE_NAME}`,
  ).toBeTruthy();
}

function expectNoNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)),
    `${context} should not issue a normal ${AUTH_COOKIE_NAME}`,
  ).toBeFalsy();
}

function webCookieBaseURL() {
  return new URL(readEnv('PLAYWRIGHT_BASE_URL') || 'http://localhost:3000');
}

function getResetFixtureOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'reset-required fixture setup blocked');
  expect(setupState.resetFixture, 'reset-required fixture should be created by spec setup').not.toBeNull();
  return setupState.resetFixture as ResetFixture;
}

function getDispatcherCredentialsOrSkip() {
  if (setupState.dispatcherFixture) {
    return {
      email: setupState.dispatcherFixture.email,
      password: setupState.dispatcherFixture.password,
    };
  }

  const credentials = readDispatcherEnvCredentials();
  test.skip(!credentials, 'Requires spec-created dispatcher fixture or valid dispatcher env credentials');
  return credentials as LoginCredentials;
}

function getTechnicianCredentialsOrSkip() {
  if (setupState.technicianFixture) {
    return {
      email: setupState.technicianFixture.email,
      password: setupState.technicianFixture.password,
    };
  }

  const credentials = readTechnicianEnvCredentials();
  test.skip(!credentials, 'Requires spec-created technician fixture or valid technician env credentials');
  return credentials as LoginCredentials;
}

function verifyRequiredRoleEnumValues() {
  const roles = readPrismaUserRoles();
  const requiredRoles: UserRole[] = ['OWNER', 'DISPATCHER', 'TECHNICIAN'];
  const missingRoles = requiredRoles.filter((role) => roles[role] !== role);

  if (missingRoles.length > 0) {
    return `role-enum-missing: ${missingRoles.join(', ')}`;
  }

  return null;
}

async function createUserFixture(
  prisma: PrismaClientLike,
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

  setupState.createdUserIds.push(user.id);

  return user;
}

async function loginAndExpectRole(request: APIRequestContext, credentials: LoginCredentials, role: UserRole) {
  const apiURL = getApiURL();
  const loginResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: credentials.email,
      password: credentials.password,
    },
  });

  expect(loginResponse.status()).toBe(200);
  expect(
    loginResponse
      .headersArray()
      .some((header) => header.name.toLowerCase() === 'set-cookie' && isNormalAuthCookieSetHeader(header.value)),
    `${role} login should issue a normal auth session cookie`,
  ).toBeTruthy();

  const loginPayload: unknown = await loginResponse.json();
  expect(isResetRequiredPayload(loginPayload), `${role} login should not return resetRequired`).toBeFalsy();
  expect(isAuthIdentity(loginPayload), `${role} login should return an auth identity`).toBeTruthy();

  if (isAuthIdentity(loginPayload)) {
    expect(loginPayload.role).toBe(role);
    expect(loginPayload.branchId).toBe(RESET_OWNER_BRANCH_ID);
  }

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(200);
  const mePayload: unknown = await meResponse.json();
  expect(isAuthIdentity(mePayload), `${role} /auth/me should return an auth identity`).toBeTruthy();

  if (isAuthIdentity(mePayload)) {
    expect(mePayload.role).toBe(role);
    expect(mePayload.branchId).toBe(RESET_OWNER_BRANCH_ID);
  }
}

test.beforeAll(async ({ request }) => {
  const safetyBlocker = await assertFixtureSafetyGate();

  if (safetyBlocker) {
    setSetupBlocker(safetyBlocker);
    return;
  }

  const prisma = createPrismaClient();
  const identity = buildUniqueResetFixtureIdentity();
  const dispatcherIdentity = buildUniqueLoginFixtureIdentity('reset-dispatcher-e2e');
  const technicianIdentity = buildUniqueLoginFixtureIdentity('reset-technician-e2e');

  try {
    const roleBlocker = verifyRequiredRoleEnumValues();
    if (roleBlocker) {
      setSetupBlocker(roleBlocker);
      return;
    }

    const branch = await prisma.branch.findUnique({
      where: { id: RESET_OWNER_BRANCH_ID },
      select: { id: true },
    });

    if (!branch) {
      setSetupBlocker('branch-missing: dev-test-branch');
      return;
    }

    const user = await createUserFixture(
      prisma,
      branch.id,
      'OWNER',
      identity.email,
      identity.temporaryPassword,
      'Reset Owner E2E',
    );
    const dispatcherUser = await createUserFixture(
      prisma,
      branch.id,
      'DISPATCHER',
      dispatcherIdentity.email,
      dispatcherIdentity.password,
      'Reset Dispatcher E2E',
    );
    const technicianUser = await createUserFixture(
      prisma,
      branch.id,
      'TECHNICIAN',
      technicianIdentity.email,
      technicianIdentity.password,
      'Reset Technician E2E',
    );

    setupState.resetFixture = {
      userId: user.id,
      email: user.email,
      temporaryPassword: identity.temporaryPassword,
      newPassword: identity.newPassword,
      staleCookieHeader: '',
      staleCookieBrowserValue: '',
    };
    setupState.dispatcherFixture = {
      userId: dispatcherUser.id,
      email: dispatcherUser.email,
      password: dispatcherIdentity.password,
      role: 'DISPATCHER',
    };
    setupState.technicianFixture = {
      userId: technicianUser.id,
      email: technicianUser.email,
      password: technicianIdentity.password,
      role: 'TECHNICIAN',
    };

    const loginResponse = await request.post(`${getApiURL()}/auth/login`, {
      data: {
        email: identity.email,
        password: identity.temporaryPassword,
      },
    });

    if (!loginResponse.ok()) {
      setSetupBlocker('pre-flip-owner-login-failed');
      return;
    }

    const parsedCookie = parseAuthSetCookie(
      loginResponse
        .headersArray()
        .filter((header) => header.name.toLowerCase() === 'set-cookie')
        .map((header) => header.value),
    );

    const now = new Date();
    const expiresAt = new Date(now.getTime() + RESET_EXPIRES_MS);

    const updateCount = await prisma.$transaction(async (transaction: PrismaTransaction) => {
      const updated = await transaction.user.updateMany({
        where: {
          id: user.id,
          passwordResetRequired: false,
        },
        data: {
          passwordResetRequired: true,
          passwordResetRequiredAt: now,
          passwordResetExpiresAt: expiresAt,
          passwordChangedAt: null,
        },
      });

      return updated.count;
    });

    if (updateCount !== 1) {
      setSetupBlocker('owner-flip-failed');
      return;
    }

    setupState.resetFixture.staleCookieHeader = parsedCookie.staleCookieHeader;
    setupState.resetFixture.staleCookieBrowserValue = parsedCookie.staleCookieBrowserValue;
  } catch {
    setSetupBlocker('db-hash-access-blocked');
  } finally {
    await prisma.$disconnect();
  }
});

test.afterAll(async () => {
  if (setupState.createdUserIds.length === 0) {
    setupState.cleanup = 'not-needed';
    return;
  }

  let prisma: PrismaClientLike | null = null;

  try {
    prisma = createPrismaClient();

    await prisma.auditLog.deleteMany({
      where: {
        OR: setupState.createdUserIds.flatMap((userId) => [
          { entityType: 'User' as const, entityId: userId },
          { userId },
        ]),
      },
    });
    for (const userId of setupState.createdUserIds) {
      await prisma.user.delete({ where: { id: userId } });
    }
    setupState.cleanup = 'deleted-unique-users';
    setupState.residue = 'none';
  } catch {
    try {
      if (prisma) {
        for (const userId of setupState.createdUserIds) {
          await prisma.user.update({
            where: { id: userId },
            data: { isActive: false },
          });
        }
        setupState.cleanup = 'deactivated-unique-users';
        setupState.residue = 'unique inactive auth fixtures may remain';
        console.warn('[reset-required-auth] cleanup: unique fixtures deactivated after delete failed');
        return;
      }

      setupState.cleanup = 'failed';
      setupState.residue = 'unique auth fixtures may remain';
      console.warn('[reset-required-auth] cleanup: prisma unavailable for fixture cleanup');
    } catch {
      setupState.cleanup = 'failed';
      setupState.residue = 'unique auth fixtures may remain';
      console.warn('[reset-required-auth] cleanup: unique fixture cleanup failed');
    }
  } finally {
    if (prisma) {
      try {
        await prisma.$disconnect();
      } catch {
        console.warn('[reset-required-auth] cleanup: prisma disconnect failed');
      }
    }
  }
});

test('reset-required login challenge does not issue a normal session cookie', async ({ request }) => {
  const fixture = getResetFixtureOrSkip();

  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: fixture.email,
      password: fixture.temporaryPassword,
    },
  });

  expect(response.status()).toBe(200);

  const payload: unknown = await response.json();
  expect(isResetRequiredPayload(payload), 'reset-required login should return the reset challenge payload').toBeTruthy();

  if (!isResetRequiredPayload(payload)) {
    return;
  }

  expect(payload.email).toBe(fixture.email.toLowerCase());
  expect(
    Number.isNaN(new Date(payload.passwordResetExpiresAt).getTime()),
    'reset expiry should be a valid timestamp',
  ).toBeFalsy();

  const setCookieHeaders = response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie')
    .map((header) => header.value);

  expectNoNormalAuthCookie(setCookieHeaders, 'reset-required login challenge');

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(401);
});

test('reset-required browser login clears a stale normal cookie and shows reset form', async ({ context, page }) => {
  const fixture = getResetFixtureOrSkip();

  const baseURL = webCookieBaseURL();
  await context.addCookies([
    {
      name: AUTH_COOKIE_NAME,
      value: fixture.staleCookieBrowserValue,
      domain: baseURL.hostname,
      path: '/',
      httpOnly: true,
      secure: baseURL.protocol === 'https:',
      sameSite: 'Lax',
    },
  ]);

  await page.goto('/login');
  await page.locator('#email').fill(fixture.email);
  await page.locator('#password').fill(fixture.temporaryPassword);
  await page.locator('button[type="submit"]').click();

  await expect(page.locator('#reset-current-password')).toBeVisible();
  await expect(page.getByText('Password reset is required before this account can continue.')).toBeVisible();

  const storageContainsPassword = await page.evaluate(
    ({ temporaryPassword, newPassword }) => {
      const storageValues = [
        ...Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.localStorage.getItem(key) ?? ''),
        ...Array.from({ length: window.sessionStorage.length }, (_, index) => window.sessionStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.sessionStorage.getItem(key) ?? ''),
      ];

      return storageValues.some((value) => value.includes(temporaryPassword) || value.includes(newPassword));
    },
    {
      temporaryPassword: fixture.temporaryPassword,
      newPassword: fixture.newPassword,
    },
  );
  expect(storageContainsPassword, 'passwords should not be stored in browser storage').toBeFalsy();

  const authCookies = (await context.cookies()).filter((cookie) => cookie.name === AUTH_COOKIE_NAME);
  expect(authCookies, 'reset-required browser login should remove normal auth cookies').toHaveLength(0);
});

test('reset-required stale session is rejected by auth/me and jobs access', async ({ context, page, request }) => {
  const fixture = getResetFixtureOrSkip();

  const apiURL = getApiURL();
  const meResponse = await request.get(`${apiURL}/auth/me`, {
    headers: {
      Cookie: fixture.staleCookieHeader,
    },
  });

  expect(meResponse.status()).toBe(401);
  expectAuthCookieCleared(
    meResponse
      .headersArray()
      .filter((header) => header.name.toLowerCase() === 'set-cookie')
      .map((header) => header.value),
    'GET /auth/me stale reset-required session',
  );

  const jobsResponse = await request.get(`${apiURL}/jobs`, {
    headers: {
      Cookie: fixture.staleCookieHeader,
    },
  });
  expect(jobsResponse.status()).toBe(401);

  const baseURL = webCookieBaseURL();
  await context.addCookies([
    {
      name: AUTH_COOKIE_NAME,
      value: fixture.staleCookieBrowserValue,
      domain: baseURL.hostname,
      path: '/',
      httpOnly: true,
      secure: baseURL.protocol === 'https:',
      sameSite: 'Lax',
    },
  ]);

  await page.goto('/jobs');
  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fjobs$|\/login\?redirectTo=\/jobs$/);
});

test('normal dispatcher and technician login flows still authenticate', async ({ request }) => {
  const dispatcherCredentials = getDispatcherCredentialsOrSkip();
  const technicianCredentials = getTechnicianCredentialsOrSkip();

  await loginAndExpectRole(request, dispatcherCredentials, 'DISPATCHER');
  await loginAndExpectRole(request, technicianCredentials, 'TECHNICIAN');
});

test('reset completion invalidates the temp password and allows the new password after re-login', async ({ request }) => {
  const fixture = getResetFixtureOrSkip();

  const apiURL = getApiURL();
  const invalidCurrentPasswordResponse = await request.post(`${apiURL}/auth/required-password-reset/complete`, {
    data: {
      email: fixture.email,
      currentPassword: `${fixture.temporaryPassword}-invalid`,
      newPassword: fixture.newPassword,
    },
  });
  expect(invalidCurrentPasswordResponse.status()).toBe(401);

  const resetResponse = await request.post(`${apiURL}/auth/required-password-reset/complete`, {
    data: {
      email: fixture.email,
      currentPassword: fixture.temporaryPassword,
      newPassword: fixture.newPassword,
    },
  });

  expect(resetResponse.status()).toBe(200);
  const resetSetCookieHeaders = resetResponse
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie')
    .map((header) => header.value);
  expect(resetSetCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header))).toBeFalsy();

  const resetPayload = (await resetResponse.json()) as { message?: unknown };
  expect(resetPayload.message).toBe('Password reset complete. Please log in again.');

  const meBeforeReloginResponse = await request.get(`${apiURL}/auth/me`);
  expect(meBeforeReloginResponse.status()).toBe(401);

  const oldPasswordLoginResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: fixture.email,
      password: fixture.temporaryPassword,
    },
  });
  expect(oldPasswordLoginResponse.status()).toBe(401);

  const newPasswordLoginResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: fixture.email,
      password: fixture.newPassword,
    },
  });
  expect(newPasswordLoginResponse.status()).toBe(200);
  expect(
    newPasswordLoginResponse
      .headersArray()
      .some((header) => header.name.toLowerCase() === 'set-cookie' && isNormalAuthCookieSetHeader(header.value)),
    'new password login should issue a normal auth session cookie',
  ).toBeTruthy();

  const newPasswordLoginPayload: unknown = await newPasswordLoginResponse.json();
  expect(isResetRequiredPayload(newPasswordLoginPayload), 'new password login should not return resetRequired').toBeFalsy();

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(200);

  const auditRows = await readResetAuditRows(fixture.userId);
  const challengeRow = requireAuditRow(auditRows, RESET_AUDIT_ACTIONS.loginChallenge);
  const failedRow = requireAuditRow(auditRows, RESET_AUDIT_ACTIONS.failed);
  const completedRow = requireAuditRow(auditRows, RESET_AUDIT_ACTIONS.completed);

  expectResetAuditRow(challengeRow, fixture);
  const challengeMetadata = requireAuditMetadata(challengeRow);
  expectWhitelistOnlyMetadata(challengeMetadata, ['role', 'resetRequired', 'resetExpired']);
  expect(challengeMetadata.role).toBe('OWNER');
  expect(challengeMetadata.resetRequired).toBe(true);
  expect(typeof challengeMetadata.resetExpired).toBe('boolean');
  expect(challengeMetadata.resetExpired).toBe(false);
  expectSafeAuditMetadata(challengeMetadata, fixture);

  expectResetAuditRow(failedRow, fixture);
  const failedMetadata = requireAuditMetadata(failedRow);
  expectWhitelistOnlyMetadata(failedMetadata, ['reason', 'role']);
  expect(failedMetadata.reason).toBe('invalid_or_unknown');
  expect(failedMetadata.role).toBe('OWNER');
  expectSafeAuditMetadata(failedMetadata, fixture);

  expectResetAuditRow(completedRow, fixture);
  const completedMetadata = requireAuditMetadata(completedRow);
  expectWhitelistOnlyMetadata(completedMetadata, ['role', 'resetRequiredCleared']);
  expect(completedMetadata.role).toBe('OWNER');
  expect(completedMetadata.resetRequiredCleared).toBe(true);
  expectSafeAuditMetadata(completedMetadata, fixture);
});
