// RTE: Verifies MFA recovery code generation, hashed storage, one-time use, and login fallback.
// Boundary: recovery-code auth behavior only; uses safety-gated local/dev fixtures and never logs codes or secrets.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { generate } from '../../api/node_modules/otplib';
import { authenticateBrowserContext, getApiURL } from './helpers/auth';

test.describe.configure({ mode: 'serial' });

const AUTH_COOKIE_NAME = 'airbiz_session';
const RESET_EXPIRES_MS = 60 * 60 * 1000;
const RECOVERY_CODE_COUNT = 10;
const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260507093000_add_mfa_recovery_codes/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/auth/auth.controller.ts',
  'apps/api/src/auth/auth.service.ts',
  'apps/api/src/auth/mfa-login-rate-limit.ts',
  'apps/api/src/auth/mfa-recovery-code-hash.ts',
  'apps/api/src/auth/mfa-recovery-codes.service.ts',
  'apps/web/app/login/LoginForm.tsx',
  'apps/web/app/settings/security/page.tsx',
  'apps/web/app/settings/security/MfaRecoveryCodesCard.tsx',
  'apps/web/app/styles.css',
  'apps/web/app/styles/features/security.css',
  'apps/web/e2e/helpers/auth.ts',
  'apps/web/e2e/helpers/test-fixtures.ts',
  'apps/web/e2e/mfa-recovery-codes.spec.ts',
  'apps/web/e2e/mfa-setup-ui.spec.ts',
  'apps/web/e2e/mfa-totp-auth.spec.ts',
  'apps/web/e2e/reset-required-auth.spec.ts',
  'apps/web/e2e/jobs-api-auth.spec.ts',
  'apps/web/e2e/technician-api-auth.spec.ts',
  'apps/web/e2e/technician-route-auth.spec.ts',
  'apps/web/e2e/technician-status.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

type UserRole = 'OWNER' | 'ADMIN' | 'DISPATCHER' | 'TECHNICIAN';

type LoginCredentials = {
  email: string;
  password: string;
};

type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  branchId: string;
  mfaEnabled: boolean;
};

type MfaRequiredPayload = {
  mfaRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
};

type ResetRequiredPayload = {
  resetRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
  passwordResetExpiresAt: string;
};

type RecoveryStatusPayload = {
  unusedCount: number;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchId: string | null;
  owner: (LoginCredentials & { userId: string }) | null;
  admin: (LoginCredentials & { userId: string }) | null;
  dispatcher: (LoginCredentials & { userId: string }) | null;
  technician: (LoginCredentials & { userId: string }) | null;
  ownerRecoveryCodes: string[];
  adminRecoveryCodes: string[];
  createdUserIds: string[];
  createdBranchIds: string[];
};

type PrismaClientLike = {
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
      where: {
        OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }>;
      };
    }): Promise<unknown>;
  };
  $disconnect(): Promise<void>;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  branchId: null,
  owner: null,
  admin: null,
  dispatcher: null,
  technician: null,
  ownerRecoveryCodes: [],
  adminRecoveryCodes: [],
  createdUserIds: [],
  createdBranchIds: [],
};

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[mfa-recovery-codes] skipped: ${reason}`);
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

function parseGitStatusPath(line: string) {
  const renamedPath = line.includes(' -> ') ? line.split(' -> ').at(-1) ?? line : line;

  if (renamedPath.length >= 4 && renamedPath[2] === ' ') {
    return renamedPath.slice(3);
  }

  return renamedPath.slice(2).trimStart();
}

function isIgnoredGeneratedPath(pathValue: string) {
  return (
    pathValue === 'apps/api/tsconfig.tsbuildinfo' ||
    pathValue === 'apps/web/tsconfig.tsbuildinfo' ||
    pathValue === 'apps/web/test-results/.last-run.json' ||
    pathValue.startsWith('apps/web/test-results/')
  );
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

function createPrismaClient(): PrismaClientLike {
  const prismaModulePath = join(findRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const prismaModule = require(prismaModulePath) as { PrismaClient: new () => PrismaClientLike };

  return new prismaModule.PrismaClient();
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

function uniqueSuffix() {
  return `${Date.now()}-${randomBytes(6).toString('hex')}`;
}

function buildCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Recovery-${suffix}-Aa1!`,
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
    typeof identity.branchId === 'string' &&
    typeof identity.mfaEnabled === 'boolean'
  );
}

function isMfaRequiredPayload(value: unknown): value is MfaRequiredPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<MfaRequiredPayload>;
  return payload.mfaRequired === true && typeof payload.email === 'string' && (payload.role === 'OWNER' || payload.role === 'ADMIN');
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

function isRecoveryStatusPayload(value: unknown): value is RecoveryStatusPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<RecoveryStatusPayload>;
  return typeof payload.unusedCount === 'number' && Number.isInteger(payload.unusedCount) && payload.unusedCount >= 0;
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

function getSetCookieHeaders(response: { headersArray(): Array<{ name: string; value: string }> }) {
  return response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie')
    .map((header) => header.value);
}

function expectNoNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)),
    `${context} should not issue a normal ${AUTH_COOKIE_NAME}`,
  ).toBeFalsy();
}

function expectNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)),
    `${context} should issue a normal ${AUTH_COOKIE_NAME}`,
  ).toBeTruthy();
}

function getFixtureOrSkip<T>(value: T | null, label: string) {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'MFA recovery fixture setup blocked');
  expect(value, `${label} fixture should exist`).not.toBeNull();
  return value as T;
}

async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `MFA Recovery ${role}`,
      email: credentials.email,
      passwordHash: await hashPassword(credentials.password),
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

async function enableMfaAndGenerateCodes(page: Page, owner: LoginCredentials) {
  await page.goto('/settings/security');
  await page.getByRole('button', { name: 'Start MFA setup' }).click();
  await expect(page.locator('#mfa-setup-secret')).toBeVisible({ timeout: 15_000 });

  const secret = await page.locator('#mfa-setup-secret').inputValue();
  const totpCode = await generate({ secret, strategy: 'totp' });

  await page.locator('#mfa-setup-code').fill(totpCode);
  await page.getByRole('button', { name: 'Enable MFA' }).click();
  await expect(page.getByRole('heading', { name: 'MFA is enabled' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Recovery codes' })).toBeVisible();
  await page.getByRole('button', { name: 'Generate recovery codes' }).click();
  await expect(page.getByText('Save these recovery codes now. They will not be shown again.')).toBeVisible();

  const codeTexts = await page.locator('.recovery-code-list code').allTextContents();
  expect(codeTexts, `${owner.email} should receive the expected recovery code count`).toHaveLength(RECOVERY_CODE_COUNT);

  return codeTexts;
}

test.beforeAll(async () => {
  const safetyBlocker = await assertFixtureSafetyGate();

  if (safetyBlocker) {
    setSetupBlocker(safetyBlocker);
    return;
  }

  const prisma = createPrismaClient();
  const suffix = uniqueSuffix();
  const branchId = `mfa-recovery-${suffix}`;
  const ownerCredentials = buildCredentials('mfa-recovery-owner');
  const adminCredentials = buildCredentials('mfa-recovery-admin');
  const dispatcherCredentials = buildCredentials('mfa-recovery-dispatcher');
  const technicianCredentials = buildCredentials('mfa-recovery-technician');

  try {
    const branch = await prisma.branch.create({
      data: {
        id: branchId,
        name: `MFA Recovery ${suffix}`,
      },
      select: { id: true },
    });
    setupState.branchId = branch.id;
    setupState.createdBranchIds.push(branch.id);

    const owner = await createUserFixture(prisma, branch.id, 'OWNER', ownerCredentials);
    const admin = await createUserFixture(prisma, branch.id, 'ADMIN', adminCredentials);
    const dispatcher = await createUserFixture(prisma, branch.id, 'DISPATCHER', dispatcherCredentials);
    const technician = await createUserFixture(prisma, branch.id, 'TECHNICIAN', technicianCredentials);

    setupState.owner = { userId: owner.id, email: owner.email, password: ownerCredentials.password };
    setupState.admin = { userId: admin.id, email: admin.email, password: adminCredentials.password };
    setupState.dispatcher = { userId: dispatcher.id, email: dispatcher.email, password: dispatcherCredentials.password };
    setupState.technician = { userId: technician.id, email: technician.email, password: technicianCredentials.password };
  } catch {
    setSetupBlocker('fixture-create-failed');
  } finally {
    await prisma.$disconnect();
  }
});

test.afterAll(async () => {
  if (setupState.createdUserIds.length === 0 && setupState.createdBranchIds.length === 0) {
    setupState.cleanup = 'not-needed';
    return;
  }

  const prisma = createPrismaClient();

  try {
    await prisma.mfaRecoveryCode.deleteMany({ where: { userId: { in: setupState.createdUserIds } } });
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: setupState.createdUserIds } },
          { entityId: { in: [...setupState.createdUserIds, ...setupState.createdBranchIds] } },
        ],
      },
    });
    await prisma.user.deleteMany({ where: { id: { in: setupState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: setupState.createdBranchIds } } });
    setupState.cleanup = 'completed';
    setupState.residue = 'none';
  } catch {
    try {
      await prisma.user.updateMany({
        where: { id: { in: setupState.createdUserIds } },
        data: { isActive: false },
      });
      setupState.cleanup = 'deactivated-users';
      setupState.residue = 'created inactive auth fixtures may remain';
      console.warn('[mfa-recovery-codes] cleanup warning: created users were deactivated after delete failed');
    } catch {
      setupState.cleanup = 'failed';
      setupState.residue = 'created auth fixtures may remain';
      console.warn('[mfa-recovery-codes] cleanup warning: fixture cleanup failed');
    }
  } finally {
    await prisma.$disconnect();
  }
});

test('OWNER with MFA enabled can generate recovery codes that are displayed once and stored hashed only', async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(90_000);
  const owner = getFixtureOrSkip(setupState.owner, 'owner');

  await authenticateBrowserContext(request, context, owner);
  const recoveryCodes = await enableMfaAndGenerateCodes(page, owner);
  setupState.ownerRecoveryCodes = recoveryCodes;

  await expect(page.getByText('Each code can be used once.')).toBeVisible();
  await expect(page.getByText('Do not share these codes.')).toBeVisible();

  const storageContainsRecoveryCode = await page.evaluate((codes) => {
    const storageValues = [
      ...Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index))
        .filter((key): key is string => Boolean(key))
        .map((key) => window.localStorage.getItem(key) ?? ''),
      ...Array.from({ length: window.sessionStorage.length }, (_, index) => window.sessionStorage.key(index))
        .filter((key): key is string => Boolean(key))
        .map((key) => window.sessionStorage.getItem(key) ?? ''),
    ];

    return storageValues.some((value) => codes.some((code) => value.includes(code)));
  }, recoveryCodes);
  expect(storageContainsRecoveryCode, 'browser storage must not keep recovery codes').toBeFalsy();

  await page.getByRole('button', { name: 'I have saved these codes' }).click();
  await expect(page.locator('.recovery-code-list code')).toHaveCount(0);

  const prisma = createPrismaClient();
  try {
    const storedCodes = await prisma.mfaRecoveryCode.findMany({
      where: { userId: owner.userId },
      select: { codeHash: true, usedAt: true },
      orderBy: { createdAt: 'asc' },
    });
    expect(storedCodes).toHaveLength(RECOVERY_CODE_COUNT);
    expect(storedCodes.every((record) => record.codeHash.startsWith('$argon2id$'))).toBeTruthy();
    expect(storedCodes.every((record) => record.usedAt === null)).toBeTruthy();
    expect(
      storedCodes.some((record) => recoveryCodes.some((code) => record.codeHash.includes(code))),
      'stored recovery hashes must not include plaintext codes',
    ).toBeFalsy();
  } finally {
    await prisma.$disconnect();
  }
});

test('status endpoint returns unusedCount only and regenerate invalidates old codes', async ({ page, context, request }) => {
  test.setTimeout(90_000);
  const admin = getFixtureOrSkip(setupState.admin, 'admin');
  const apiURL = getApiURL();

  await authenticateBrowserContext(request, context, admin);
  const firstCodes = await enableMfaAndGenerateCodes(page, admin);

  const statusResponse = await request.get(`${apiURL}/auth/mfa/recovery-codes/status`);
  expect(statusResponse.status()).toBe(200);
  const statusPayload: unknown = await statusResponse.json();
  expect(isRecoveryStatusPayload(statusPayload), 'status endpoint should return unusedCount only').toBeTruthy();
  expect(Object.keys(statusPayload as Record<string, unknown>).sort()).toEqual(['unusedCount']);

  await page.getByRole('button', { name: 'Generate recovery codes' }).click();
  await expect(page.locator('.recovery-code-list code')).toHaveCount(RECOVERY_CODE_COUNT);
  setupState.adminRecoveryCodes = await page.locator('.recovery-code-list code').allTextContents();

  const oldCodeLoginResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: admin.email,
      password: admin.password,
      recoveryCode: firstCodes[0],
    },
  });
  expect(oldCodeLoginResponse.status()).toBe(401);
  expectNoNormalAuthCookie(getSetCookieHeaders(oldCodeLoginResponse), 'old recovery code after regenerate');
});

test('valid recovery code login succeeds once and invalid recovery code fails without a normal cookie', async ({ request }) => {
  const owner = getFixtureOrSkip(setupState.owner, 'owner');
  test.skip(setupState.ownerRecoveryCodes.length === 0, 'owner recovery codes were not generated');
  const apiURL = getApiURL();

  const passwordOnlyResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
    },
  });
  expect(passwordOnlyResponse.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(passwordOnlyResponse), 'password-only MFA recovery owner login');
  const passwordOnlyPayload: unknown = await passwordOnlyResponse.json();
  expect(isMfaRequiredPayload(passwordOnlyPayload), 'password-only MFA login should return mfaRequired').toBeTruthy();

  const validRecoveryResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      recoveryCode: setupState.ownerRecoveryCodes[0],
    },
  });
  expect(validRecoveryResponse.status()).toBe(200);
  expectNormalAuthCookie(getSetCookieHeaders(validRecoveryResponse), 'valid recovery code login');
  const validRecoveryPayload: unknown = await validRecoveryResponse.json();
  expect(isAuthIdentity(validRecoveryPayload), 'valid recovery code login should return identity').toBeTruthy();

  const statusResponse = await request.get(`${apiURL}/auth/mfa/recovery-codes/status`);
  expect(statusResponse.status()).toBe(200);
  const statusPayload: unknown = await statusResponse.json();
  expect(isRecoveryStatusPayload(statusPayload), 'status endpoint should return unusedCount after use').toBeTruthy();

  if (isRecoveryStatusPayload(statusPayload)) {
    expect(statusPayload.unusedCount).toBe(RECOVERY_CODE_COUNT - 1);
  }

  const reuseResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      recoveryCode: setupState.ownerRecoveryCodes[0],
    },
  });
  expect(reuseResponse.status()).toBe(401);
  expectNoNormalAuthCookie(getSetCookieHeaders(reuseResponse), 'reused recovery code login');

  const invalidResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      recoveryCode: 'AAAAA-AAAAA-AAAAA-AAAAA',
    },
  });
  expect(invalidResponse.status()).toBe(401);
  expectNoNormalAuthCookie(getSetCookieHeaders(invalidResponse), 'invalid recovery code login');
});

test('reset-required still takes priority over MFA recovery codes', async ({ request }) => {
  const owner = getFixtureOrSkip(setupState.owner, 'owner');
  test.skip(setupState.ownerRecoveryCodes.length < 2, 'owner recovery codes were not generated');
  const prisma = createPrismaClient();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESET_EXPIRES_MS);

  try {
    const updated = await prisma.user.updateMany({
      where: {
        id: owner.userId,
        passwordResetRequired: false,
      },
      data: {
        passwordResetRequired: true,
        passwordResetRequiredAt: now,
        passwordResetExpiresAt: expiresAt,
        passwordChangedAt: null,
      },
    });
    expect(updated.count).toBe(1);
  } finally {
    await prisma.$disconnect();
  }

  const response = await request.post(`${getApiURL()}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      recoveryCode: setupState.ownerRecoveryCodes[1],
    },
  });
  expect(response.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), 'reset-required MFA recovery owner login');

  const payload: unknown = await response.json();
  expect(isResetRequiredPayload(payload), 'reset-required should take priority over MFA recovery code').toBeTruthy();
  expect(isMfaRequiredPayload(payload), 'reset-required login should not return mfaRequired').toBeFalsy();
});

test('DISPATCHER and TECHNICIAN login remains unchanged', async ({ request }) => {
  const dispatcher = getFixtureOrSkip(setupState.dispatcher, 'dispatcher');
  const technician = getFixtureOrSkip(setupState.technician, 'technician');
  const apiURL = getApiURL();

  for (const [role, credentials] of [
    ['DISPATCHER', dispatcher],
    ['TECHNICIAN', technician],
  ] as const) {
    const response = await request.post(`${apiURL}/auth/login`, {
      data: {
        email: credentials.email,
        password: credentials.password,
      },
    });
    expect(response.status(), `${role} login should remain password-only`).toBe(200);
    expectNormalAuthCookie(getSetCookieHeaders(response), `${role} login`);
    const payload: unknown = await response.json();
    expect(isAuthIdentity(payload), `${role} login should return identity`).toBeTruthy();

    if (isAuthIdentity(payload)) {
      expect(payload.role).toBe(role);
      expect(payload.branchId).toBe(setupState.branchId);
    }
  }
});
