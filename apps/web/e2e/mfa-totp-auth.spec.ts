// RTE: Verifies OWNER/ADMIN TOTP MFA auth behavior with self-contained local/dev fixtures.
// Boundary: E2E auth/MFA behavior only; creates safety-gated fixture users and never prints TOTP secrets or codes.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { expect, test, type APIRequestContext } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { generate } from '../../api/node_modules/otplib';
import { getApiURL } from './helpers/auth';

test.describe.configure({ mode: 'serial' });

const AUTH_COOKIE_NAME = 'airbiz_session';
const RESET_EXPIRES_MS = 60 * 60 * 1000;
const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260506030000_add_totp_mfa_fields/migration.sql',
  'prisma/migrations/20260507093000_add_mfa_recovery_codes/migration.sql',
  'apps/api/package.json',
  'pnpm-lock.yaml',
  'apps/api/src/app.module.ts',
  'apps/api/src/auth/auth.controller.ts',
  'apps/api/src/auth/auth.service.ts',
  'apps/api/src/auth/mfa-login-rate-limit.ts',
  'apps/api/src/auth/mfa-recovery-code-hash.ts',
  'apps/api/src/auth/mfa-recovery-codes.service.ts',
  'apps/api/src/auth/totp-mfa.service.ts',
  'apps/api/src/config/env.validation.ts',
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

type UserRole = 'OWNER' | 'DISPATCHER' | 'TECHNICIAN';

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

type TotpSetupPayload = {
  secret: string;
  otpauthUrl: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchId: string | null;
  owner: (LoginCredentials & { userId: string; totpSecret: string | null }) | null;
  dispatcher: (LoginCredentials & { userId: string }) | null;
  technician: (LoginCredentials & { userId: string }) | null;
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
    findUnique(args: {
      where: { id: string };
      select: {
        mfaEnabled: true;
        mfaTotpSecretEncrypted: true;
        mfaTotpVerifiedAt: true;
      };
    }): Promise<{
      mfaEnabled: boolean;
      mfaTotpSecretEncrypted: string | null;
      mfaTotpVerifiedAt: Date | null;
    } | null>;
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
  dispatcher: null,
  technician: null,
  createdUserIds: [],
  createdBranchIds: [],
};

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[mfa-totp-auth] skipped: ${reason}`);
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
    password: `Mfa-${suffix}-Aa1!`,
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

function isTotpSetupPayload(value: unknown): value is TotpSetupPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<TotpSetupPayload>;
  return typeof payload.secret === 'string' && typeof payload.otpauthUrl === 'string';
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

function formatSafeApiBody(bodyText: string) {
  const trimmed = bodyText.trim();

  if (!trimmed) {
    return '(empty body)';
  }

  try {
    return JSON.stringify(JSON.parse(trimmed));
  } catch {
    return trimmed;
  }
}

function parseJsonBody(bodyText: string): unknown {
  return JSON.parse(bodyText) as unknown;
}

function getOwnerFixtureOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'MFA fixture setup blocked');
  expect(setupState.owner, 'owner fixture should exist').not.toBeNull();
  return setupState.owner as LoginCredentials & { userId: string; totpSecret: string | null };
}

function getEnabledOwnerFixtureOrSkip() {
  const owner = getOwnerFixtureOrSkip();
  expect(owner.totpSecret, 'owner TOTP secret should be available in memory after setup test').toBeTruthy();
  return owner as LoginCredentials & { userId: string; totpSecret: string };
}

function makeInvalidTotpCode(validCode: string) {
  const nextValue = (Number(validCode) + 1) % 1_000_000;
  const invalidCode = nextValue.toString().padStart(6, '0');

  return invalidCode === validCode ? '000000' : invalidCode;
}

async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `MFA E2E ${role}`,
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

async function loginAndExpectRole(request: APIRequestContext, credentials: LoginCredentials, role: UserRole) {
  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: credentials.email,
      password: credentials.password,
    },
  });
  const responseBodyText = await response.text();
  expect(
    response.status(),
    `POST /auth/login should authenticate ${role} fixture; received ${response.status()} ${formatSafeApiBody(responseBodyText)}`,
  ).toBe(200);
  expectNormalAuthCookie(getSetCookieHeaders(response), `${role} login`);

  const payload: unknown = parseJsonBody(responseBodyText);
  expect(isAuthIdentity(payload), `${role} login should return identity`).toBeTruthy();

  if (isAuthIdentity(payload)) {
    expect(payload.role).toBe(role);
    expect(payload.branchId).toBe(setupState.branchId);
  }

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(200);
}

test.beforeAll(async () => {
  const safetyBlocker = await assertFixtureSafetyGate();

  if (safetyBlocker) {
    setSetupBlocker(safetyBlocker);
    return;
  }

  const prisma = createPrismaClient();
  const suffix = uniqueSuffix();
  const branchId = `mfa-e2e-${suffix}`;
  const ownerCredentials = buildCredentials('mfa-owner-e2e');
  const dispatcherCredentials = buildCredentials('mfa-dispatcher-e2e');
  const technicianCredentials = buildCredentials('mfa-technician-e2e');

  try {
    const branch = await prisma.branch.create({
      data: {
        id: branchId,
        name: `MFA E2E ${suffix}`,
      },
      select: { id: true },
    });
    setupState.branchId = branch.id;
    setupState.createdBranchIds.push(branch.id);

    const owner = await createUserFixture(prisma, branch.id, 'OWNER', ownerCredentials);
    const dispatcher = await createUserFixture(prisma, branch.id, 'DISPATCHER', dispatcherCredentials);
    const technician = await createUserFixture(prisma, branch.id, 'TECHNICIAN', technicianCredentials);

    setupState.owner = {
      userId: owner.id,
      email: owner.email,
      password: ownerCredentials.password,
      totpSecret: null,
    };
    setupState.dispatcher = {
      userId: dispatcher.id,
      email: dispatcher.email,
      password: dispatcherCredentials.password,
    };
    setupState.technician = {
      userId: technician.id,
      email: technician.email,
      password: technicianCredentials.password,
    };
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
      console.warn('[mfa-totp-auth] cleanup warning: created users were deactivated after delete failed');
    } catch {
      setupState.cleanup = 'failed';
      setupState.residue = 'created auth fixtures may remain';
      console.warn('[mfa-totp-auth] cleanup warning: fixture cleanup failed');
    }
  } finally {
    await prisma.$disconnect();
  }
});

test('OWNER MFA setup returns otpauth URL and valid TOTP enables MFA with encrypted storage', async ({ request }) => {
  const owner = getOwnerFixtureOrSkip();
  const apiURL = getApiURL();
  await loginAndExpectRole(request, owner, 'OWNER');

  const setupResponse = await request.post(`${apiURL}/auth/mfa/totp/setup`);
  expect(setupResponse.status()).toBe(200);
  const setupPayload: unknown = await setupResponse.json();
  expect(isTotpSetupPayload(setupPayload), 'setup should return secret and otpauthUrl').toBeTruthy();

  if (!isTotpSetupPayload(setupPayload)) {
    return;
  }

  expect(setupPayload.otpauthUrl.startsWith('otpauth://totp/'), 'setup should return a TOTP otpauth URL').toBeTruthy();
  const totpCode = await generate({ secret: setupPayload.secret, strategy: 'totp' });
  const enableResponse = await request.post(`${apiURL}/auth/mfa/totp/enable`, {
    data: {
      secret: setupPayload.secret,
      totpCode,
    },
  });
  expect(enableResponse.status()).toBe(200);
  await expect(enableResponse).toBeOK();
  owner.totpSecret = setupPayload.secret;

  const prisma = createPrismaClient();
  try {
    const user = await prisma.user.findUnique({
      where: { id: owner.userId },
      select: {
        mfaEnabled: true,
        mfaTotpSecretEncrypted: true,
        mfaTotpVerifiedAt: true,
      },
    });
    expect(user?.mfaEnabled).toBe(true);
    expect(user?.mfaTotpSecretEncrypted, 'encrypted TOTP secret should be stored').toBeTruthy();
    expect(user?.mfaTotpVerifiedAt, 'TOTP verified timestamp should be stored').toBeTruthy();
    expect(user?.mfaTotpSecretEncrypted === setupPayload.secret, 'encrypted field must not equal plaintext secret').toBeFalsy();
    expect(
      user?.mfaTotpSecretEncrypted?.includes(setupPayload.secret),
      'encrypted field must not contain plaintext secret',
    ).toBeFalsy();
  } finally {
    await prisma.$disconnect();
  }
});

test('OWNER MFA password-only login returns mfaRequired and no normal cookie', async ({ request }) => {
  const owner = getEnabledOwnerFixtureOrSkip();
  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
    },
  });
  expect(response.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), 'password-only MFA login');

  const payload: unknown = await response.json();
  expect(isMfaRequiredPayload(payload), 'password-only MFA login should return mfaRequired').toBeTruthy();

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(401);
});

test('OWNER MFA invalid TOTP fails and does not issue a normal cookie', async ({ request }) => {
  const owner = getEnabledOwnerFixtureOrSkip();
  const apiURL = getApiURL();
  const validCode = await generate({ secret: owner.totpSecret, strategy: 'totp' });
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      totpCode: makeInvalidTotpCode(validCode),
    },
  });
  expect(response.status()).toBe(401);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), 'invalid TOTP login');

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(401);
});

test('OWNER MFA valid TOTP issues a normal session', async ({ request }) => {
  const owner = getEnabledOwnerFixtureOrSkip();
  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      totpCode: await generate({ secret: owner.totpSecret, strategy: 'totp' }),
    },
  });
  expect(response.status()).toBe(200);
  expectNormalAuthCookie(getSetCookieHeaders(response), 'valid TOTP login');

  const payload: unknown = await response.json();
  expect(isAuthIdentity(payload), 'valid TOTP login should return identity').toBeTruthy();

  if (isAuthIdentity(payload)) {
    expect(payload.role).toBe('OWNER');
    expect(payload.branchId).toBe(setupState.branchId);
  }

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(200);
});

test('browser MFA login keeps password and TOTP code out of browser storage', async ({ page }) => {
  const owner = getEnabledOwnerFixtureOrSkip();
  const totpCode = await generate({ secret: owner.totpSecret, strategy: 'totp' });

  await page.goto('/login');
  await page.locator('#email').fill(owner.email);
  await page.locator('#password').fill(owner.password);
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#totp-code')).toBeVisible();
  await page.locator('#totp-code').fill(totpCode);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/dashboard/);

  const storageContainsSecret = await page.evaluate(
    ({ password, totpCode }) => {
      const storageValues = [
        ...Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.localStorage.getItem(key) ?? ''),
        ...Array.from({ length: window.sessionStorage.length }, (_, index) => window.sessionStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.sessionStorage.getItem(key) ?? ''),
      ];

      return storageValues.some((value) => value.includes(password) || value.includes(totpCode));
    },
    {
      password: owner.password,
      totpCode,
    },
  );
  expect(storageContainsSecret, 'password and TOTP code should not be stored in browser storage').toBeFalsy();
});

test('DISPATCHER and TECHNICIAN login remains unchanged', async ({ request }) => {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'MFA fixture setup blocked');
  expect(setupState.dispatcher, 'dispatcher fixture should exist').not.toBeNull();
  expect(setupState.technician, 'technician fixture should exist').not.toBeNull();

  await loginAndExpectRole(request, setupState.dispatcher as LoginCredentials, 'DISPATCHER');
  await loginAndExpectRole(request, setupState.technician as LoginCredentials, 'TECHNICIAN');
});

test('reset-required OWNER with MFA enabled returns resetRequired before mfaRequired', async ({ request }) => {
  const owner = getEnabledOwnerFixtureOrSkip();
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

  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
    },
  });
  expect(response.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), 'reset-required MFA owner login');

  const payload: unknown = await response.json();
  expect(isResetRequiredPayload(payload), 'reset-required should take priority over MFA').toBeTruthy();
  expect(isMfaRequiredPayload(payload), 'reset-required login should not return mfaRequired').toBeFalsy();
});
