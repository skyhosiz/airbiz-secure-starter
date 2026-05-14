// RTE: MFA TOTP auth E2E safety gate.
// Boundary: exact dirty-path and local-runtime checks only; does not broaden matching semantics.
import { getApiURL } from '../auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from '../safety-gate';
import { readEnv } from './credentials';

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
  'apps/web/e2e/helpers/mfa-totp-auth',
  'apps/web/e2e/helpers/payment-safety-gate.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary',
  'apps/web/e2e/helpers/safety-gate.ts',
  'apps/web/e2e/helpers/test-fixtures.ts',
  'apps/web/e2e/mfa-recovery-codes.spec.ts',
  'apps/web/e2e/jobs-api-auth.spec.ts',
  'apps/web/e2e/reports-service-jobs-summary.spec.ts',
  'apps/web/e2e/mfa-setup-ui.spec.ts',
  'apps/web/e2e/mfa-totp-auth.spec.ts',
  'apps/web/e2e/reset-required-auth.spec.ts',
  'apps/web/e2e/technician-api-auth.spec.ts',
  'apps/web/e2e/technician-route-auth.spec.ts',
  'apps/web/e2e/technician-status.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

export function getDisallowedGitStatusPaths() {
  return assertAllowedDirtyPaths(getGitStatusPaths(getRepoRoot()), ALLOWED_DIRTY_PATHS);
}

export async function assertFixtureSafetyGate() {
  const disallowedPaths = getDisallowedGitStatusPaths();

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseSafetyBlocker = requireLocalDatabaseUrl(readEnv('DATABASE_URL'), readEnv('NODE_ENV'));
  if (databaseSafetyBlocker) {
    return databaseSafetyBlocker;
  }

  if (!(await assertApiReachable(getApiURL()))) {
    return 'api-health-unreachable';
  }

  const webURL = readEnv('PLAYWRIGHT_BASE_URL') || 'http://localhost:3000';
  if (!(await assertWebReachable(webURL))) {
    return 'web-login-unreachable';
  }

  return null;
}
