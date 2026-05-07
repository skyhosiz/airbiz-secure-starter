// RTE: Verifies the protected MFA setup UI flow with self-contained local/dev auth fixtures.
// Boundary: security settings UI and auth behavior only; it must not rely on seed credentials or print secrets.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { expect, test, type APIRequestContext } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { generate } from '../../api/node_modules/otplib';
import { authenticateBrowserContext, getApiURL } from './helpers/auth';

test.describe.configure({ mode: 'serial' });

const AUTH_COOKIE_NAME = 'airbiz_session';
const ALLOWED_DIRTY_PATHS = new Set([
  'apps/api/src/auth/auth.service.ts',
  'apps/api/src/auth/auth.controller.ts',
  'apps/api/src/auth/mfa-login-rate-limit.ts',
  'apps/api/src/auth/mfa-recovery-code-hash.ts',
  'apps/api/src/auth/mfa-recovery-codes.service.ts',
  'apps/api/src/app.module.ts',
  'prisma/schema.prisma',
  'prisma/migrations/20260507093000_add_mfa_recovery_codes/migration.sql',
  'apps/web/next.config.mjs',
  'apps/web/app/auth/session.ts',
  'apps/web/app/login/LoginForm.tsx',
  'apps/web/app/settings',
  'apps/web/app/settings/security',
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

type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchId: string | null;
  owner: (LoginCredentials & { userId: string }) | null;
  admin: (LoginCredentials & { userId: string }) | null;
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
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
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
  createdUserIds: [],
  createdBranchIds: [],
};

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[mfa-setup-ui] skipped: ${reason}`);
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
    password: `Setup-${suffix}-Aa1!`,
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

function getSetCookieHeaders(response: { headersArray(): Array<{ name: string; value: string }> }) {
  return response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie')
    .map((header) => header.value);
}

function isNormalAuthCookieSetHeader(header: string) {
  const lowerHeader = header.toLowerCase();

  const isClearHeader =
    lowerHeader.startsWith(`${AUTH_COOKIE_NAME}=`) &&
    (lowerHeader.includes('max-age=0') || lowerHeader.includes('expires=thu, 01 jan 1970'));

  return lowerHeader.startsWith(`${AUTH_COOKIE_NAME}=`) && !isClearHeader;
}

function expectNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)),
    `${context} should issue a normal ${AUTH_COOKIE_NAME}`,
  ).toBeTruthy();
}

function expectNoNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)),
    `${context} should not issue a normal ${AUTH_COOKIE_NAME}`,
  ).toBeFalsy();
}

function getFixtureOrSkip<T>(value: T | null, label: string) {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'MFA setup UI fixture setup blocked');
  expect(value, `${label} fixture should exist`).not.toBeNull();
  return value as T;
}

async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `MFA Setup UI ${role}`,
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

test.beforeAll(async () => {
  const safetyBlocker = await assertFixtureSafetyGate();

  if (safetyBlocker) {
    setSetupBlocker(safetyBlocker);
    return;
  }

  const prisma = createPrismaClient();
  const suffix = uniqueSuffix();
  const branchId = `mfa-setup-ui-${suffix}`;
  const ownerCredentials = buildCredentials('mfa-setup-owner');
  const adminCredentials = buildCredentials('mfa-setup-admin');
  const dispatcherCredentials = buildCredentials('mfa-setup-dispatcher');
  const technicianCredentials = buildCredentials('mfa-setup-technician');

  try {
    const branch = await prisma.branch.create({
      data: {
        id: branchId,
        name: `MFA Setup UI ${suffix}`,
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
    setSetupBlocker('fixture-setup-failed');
  } finally {
    await prisma.$disconnect();
  }
});

test.afterAll(async () => {
  if (setupState.createdUserIds.length === 0) {
    setupState.cleanup = 'not-needed';
    return;
  }

  const prisma = createPrismaClient();

  try {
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
      console.warn('[mfa-setup-ui] cleanup warning: created users were deactivated after delete failed');
    } catch {
      setupState.cleanup = 'failed';
      setupState.residue = 'created auth fixtures may remain';
      console.warn('[mfa-setup-ui] cleanup warning: fixture cleanup failed');
    }
  } finally {
    await prisma.$disconnect();
  }
});

test('OWNER can complete MFA setup UI and future logins require TOTP', async ({ page, context, request }) => {
  test.setTimeout(60_000);
  const owner = getFixtureOrSkip(setupState.owner, 'owner');
  const apiURL = getApiURL();

  await authenticateBrowserContext(request, context, owner);
  await page.goto('/settings/security');

  await expect(page.getByRole('heading', { name: 'Account security' })).toBeVisible();
  const startSetupButton = page.getByRole('button', { name: 'Start MFA setup' });
  await expect(startSetupButton).toBeVisible();
  const setupResponsePromise = page
    .waitForResponse(
      (response) =>
        response.request().method() === 'POST' && new URL(response.url()).pathname === '/auth/mfa/totp/setup',
      { timeout: 5000 },
    )
    .catch(() => null);
  await startSetupButton.click();
  const setupResponse = await setupResponsePromise;
  expect(setupResponse, 'POST /auth/mfa/totp/setup should be observed after clicking Start MFA setup').not.toBeNull();
  expect(setupResponse?.status(), 'POST /auth/mfa/totp/setup should return 200').toBe(200);

  await expect(page.locator('#mfa-setup-secret')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Scan or save this setup key now. For security, it will not be shown again.')).toBeVisible();
  await expect(page.getByText('If you leave or refresh this page before verifying, you will need to restart setup.')).toBeVisible();
  await expect(page.getByText('Do not share this key.')).toBeVisible();

  const secret = await page.locator('#mfa-setup-secret').inputValue();
  const otpauthUrl = await page.locator('#mfa-setup-url').inputValue();
  const totpCode = await generate({ secret, strategy: 'totp' });

  await page.locator('#mfa-setup-code').fill(totpCode);
  await page.getByRole('button', { name: 'Enable MFA' }).click();

  await expect(page.getByRole('heading', { name: 'MFA is enabled' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'MFA is enabled' })).toBeVisible();

  const meResult = await page.evaluate(async (resolvedApiUrl) => {
    const response = await fetch(`${resolvedApiUrl}/auth/me`, {
      method: 'GET',
      credentials: 'include',
    });

    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    return { status: response.status, payload };
  }, apiURL);
  expect(meResult.status).toBe(200);
  expect(isAuthIdentity(meResult.payload), 'same-session /auth/me should return an authenticated identity').toBeTruthy();

  if (isAuthIdentity(meResult.payload)) {
    expect(meResult.payload.mfaEnabled).toBe(true);
  }

  const storageContainsSensitiveValue = await page.evaluate(
    ({ expectedSecret, expectedCode, expectedUrl }) => {
      const storageValues = [
        ...Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.localStorage.getItem(key) ?? ''),
        ...Array.from({ length: window.sessionStorage.length }, (_, index) => window.sessionStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.sessionStorage.getItem(key) ?? ''),
      ];

      return storageValues.some(
        (value) => value.includes(expectedSecret) || value.includes(expectedCode) || value.includes(expectedUrl),
      );
    },
    {
      expectedSecret: secret,
      expectedCode: totpCode,
      expectedUrl: otpauthUrl,
    },
  );
  expect(storageContainsSensitiveValue, 'browser storage must not keep the setup secret, code, or otpauth URL').toBeFalsy();

  const passwordOnlyResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
    },
  });
  expect(passwordOnlyResponse.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(passwordOnlyResponse), 'password-only login after setup');
  const passwordOnlyPayload: unknown = await passwordOnlyResponse.json();
  expect(isMfaRequiredPayload(passwordOnlyPayload), 'password-only login after setup should return mfaRequired').toBeTruthy();

  const validTotpLoginResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      totpCode: await generate({ secret, strategy: 'totp' }),
    },
  });
  expect(validTotpLoginResponse.status()).toBe(200);
  expectNormalAuthCookie(getSetCookieHeaders(validTotpLoginResponse), 'valid TOTP login after setup');
  const validTotpPayload: unknown = await validTotpLoginResponse.json();
  expect(isAuthIdentity(validTotpPayload), 'valid TOTP login after setup should return identity').toBeTruthy();

  if (isAuthIdentity(validTotpPayload)) {
    expect(validTotpPayload.mfaEnabled).toBe(true);
  }
});

test('ADMIN can access the MFA setup page', async ({ page, context, request }) => {
  const admin = getFixtureOrSkip(setupState.admin, 'admin');

  await authenticateBrowserContext(request, context, admin);
  await page.goto('/settings/security');

  await expect(page.getByRole('heading', { name: 'Account security' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start MFA setup' })).toBeVisible();
  await expect(page.getByText('Protect this account with a TOTP authenticator app.')).toBeVisible();
});

test('DISPATCHER access is denied on the MFA setup page', async ({ page, context, request }) => {
  const dispatcher = getFixtureOrSkip(setupState.dispatcher, 'dispatcher');

  await authenticateBrowserContext(request, context, dispatcher);
  await page.goto('/settings/security');

  await expect(page.getByRole('heading', { name: 'Access denied' })).toBeVisible();
  await expect(page.getByText('This account cannot manage MFA setup for privileged users.')).toBeVisible();
});

test('TECHNICIAN access is denied on the MFA setup page', async ({ page, context, request }) => {
  const technician = getFixtureOrSkip(setupState.technician, 'technician');

  await authenticateBrowserContext(request, context, technician);
  await page.goto('/settings/security');

  await expect(page.getByRole('heading', { name: 'Access denied' })).toBeVisible();
  await expect(page.getByText('This account cannot manage MFA setup for privileged users.')).toBeVisible();
});
