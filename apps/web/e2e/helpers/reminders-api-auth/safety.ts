// RTE: Dirty-path safety gate for reminders API auth E2E fixtures.
// Boundary: test safety metadata only; does not relax reminder API auth behavior.
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from '../safety-gate';
import { getApiURL } from '../auth';

const ALLOWED_DIRTY_PATHS = new Set([
  'apps/api/src/app.module.ts',
  'apps/api/src/reminders',
  'apps/api/src/reminders/reminders.controller.ts',
  'apps/api/src/reminders/reminders.service.ts',
  'apps/web/e2e/helpers/self-contained-fixtures.ts',
  'apps/web/e2e/helpers/reminders-api-auth',
  'apps/web/e2e/helpers/reminders-api-auth/assertions.ts',
  'apps/web/e2e/helpers/reminders-api-auth/cases.ts',
  'apps/web/e2e/helpers/reminders-api-auth/cleanup.ts',
  'apps/web/e2e/helpers/reminders-api-auth/fixtures.ts',
  'apps/web/e2e/helpers/reminders-api-auth/index.ts',
  'apps/web/e2e/helpers/reminders-api-auth/safety.ts',
  'apps/web/e2e/helpers/reminders-api-auth/setup.ts',
  'apps/web/e2e/helpers/reminders-api-auth/state.ts',
  'apps/web/e2e/helpers/reminders-api-auth/types.ts',
  'apps/web/e2e/helpers/reports-service-jobs-summary',
  'apps/web/e2e/reminders/reminders-api-auth.spec.ts',
  'apps/web/e2e/reports/reports-service-jobs-summary.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

export async function assertRemindersApiAuthSafetyGate() {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(repoRoot), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    return databaseBlocker;
  }

  if (!(await assertApiReachable(getApiURL()))) {
    return 'api-health-unreachable';
  }

  const webURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';
  if (!(await assertWebReachable(webURL))) {
    return 'web-login-unreachable';
  }

  return null;
}
