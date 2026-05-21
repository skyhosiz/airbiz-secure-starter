// RTE: Dirty-path safety gate for MFA setup UI E2E fixtures.
// Boundary: exact test safety metadata only; does not relax MFA auth behavior.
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
  'apps/api/src/auth/auth.service.ts',
  'apps/api/src/auth/auth.controller.ts',
  'apps/api/src/auth/session-auth.guard.ts',
  'apps/api/src/auth/session-cookie.ts',
  'apps/api/src/auth/mfa-login-rate-limit.ts',
  'apps/api/src/auth/mfa-recovery-code-hash.ts',
  'apps/api/src/auth/mfa-recovery-codes.service.ts',
  'apps/api/src/app.module.ts',
  'prisma/schema.prisma',
  'prisma/migrations/20260507093000_add_mfa_recovery_codes/migration.sql',
  'prisma/migrations/20260522103000_add_user_session_version',
  'prisma/migrations/20260522103000_add_user_session_version/migration.sql',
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
  'apps/web/e2e/helpers/mfa-setup-ui',
  'apps/web/e2e/helpers/mfa-setup-ui/assertions.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/cases.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/cleanup.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/fixtures.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/index.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/owner-auth.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/owner-ui.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/role-access.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/safety.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/setup.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/state.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/types.ts',
  'apps/web/e2e/helpers/mfa-recovery-codes/safety.ts',
  'apps/web/e2e/helpers/mfa-totp-auth/safety.ts',
  'apps/web/e2e/helpers/reset-required-auth/cases-logout.ts',
  'apps/web/e2e/helpers/reset-required-auth/cases-reset.ts',
  'apps/web/e2e/helpers/reset-required-auth/index.ts',
  'apps/web/e2e/helpers/reset-required-auth/safety.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary',
  'apps/web/e2e/helpers/safety-gate.ts',
  'apps/web/e2e/helpers/test-fixtures.ts',
  'apps/web/e2e/auth/mfa-recovery-codes.spec.ts',
  'apps/web/e2e/jobs/jobs-api-auth.spec.ts',
  'apps/web/e2e/reports/reports-service-jobs-summary.spec.ts',
  'apps/web/e2e/auth/mfa-setup-ui.spec.ts',
  'apps/web/e2e/auth/mfa-totp-auth.spec.ts',
  'apps/web/e2e/auth/reset-required-auth.spec.ts',
  'apps/web/e2e/technicians/technician-api-auth.spec.ts',
  'apps/web/e2e/technicians/technician-route-auth.spec.ts',
  'apps/web/e2e/technicians/technician-status.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

export async function assertMfaSetupUiSafetyGate() {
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
