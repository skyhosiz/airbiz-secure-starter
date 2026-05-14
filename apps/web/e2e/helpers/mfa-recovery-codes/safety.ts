// RTE: Dirty-path safety gate for MFA recovery code E2E fixtures.
// Boundary: exact test safety metadata only; does not relax MFA recovery behavior.
import { getApiURL } from '../auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from '../safety-gate';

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
  'apps/web/e2e/helpers/mfa-recovery-codes',
  'apps/web/e2e/helpers/mfa-setup-ui',
  'apps/web/e2e/helpers/reports-service-jobs-summary',
  'apps/web/e2e/helpers/safety-gate.ts',
  'apps/web/e2e/helpers/test-fixtures.ts',
  'apps/web/e2e/auth/mfa-recovery-codes.spec.ts',
  'apps/web/e2e/auth/mfa-setup-ui.spec.ts',
  'apps/web/e2e/auth/mfa-totp-auth.spec.ts',
  'apps/web/e2e/auth/reset-required-auth.spec.ts',
  'apps/web/e2e/jobs/jobs-api-auth.spec.ts',
  'apps/web/e2e/reports/reports-service-jobs-summary.spec.ts',
  'apps/web/e2e/technicians/technician-api-auth.spec.ts',
  'apps/web/e2e/technicians/technician-route-auth.spec.ts',
  'apps/web/e2e/technicians/technician-status.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

export async function assertMfaRecoveryCodeSafetyGate() {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(repoRoot), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(readEnv('DATABASE_URL'), readEnv('NODE_ENV'));
  if (databaseBlocker) {
    return databaseBlocker;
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
