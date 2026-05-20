// RTE: Dirty-path safety gate for service jobs summary report E2E fixtures.
// Boundary: test safety metadata only; does not relax report API auth behavior.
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
  'apps/api/src/app.module.ts',
  'apps/api/src/reports',
  'apps/api/src/reports/reports.controller.ts',
  'apps/api/src/reports/reports.service.ts',
  'apps/web/app/reports',
  'apps/web/app/reports/service-jobs-summary/page.tsx',
  'apps/web/app/reports/service-jobs-summary/ServiceJobsReportNextActions.tsx',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/helpers/reports-service-jobs-summary',
  'apps/web/e2e/helpers/reports-service-jobs-summary/',
  'apps/web/e2e/helpers/reports-service-jobs-summary/assertions.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary/filters.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary/requests.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary/setup.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary/summary-cards.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary/types.ts',
  'apps/web/e2e/helpers/safety-gate.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary/safety.ts',
  'apps/web/e2e/reports/reports-service-jobs-summary.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

export async function assertReportsServiceJobsSummarySafetyGate() {
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(getRepoRoot()), ALLOWED_DIRTY_PATHS);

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
