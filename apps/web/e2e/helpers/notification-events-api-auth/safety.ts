// RTE: Safety gate for notification events read API E2E fixtures.
// Boundary: test safety metadata only; does not relax app auth or branch scope.
import { execFileSync } from 'node:child_process';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from '../safety-gate';
import { getApiURL } from '../auth';

const ALLOWED_DIRTY_PATHS = new Set([
  'apps/api/src/app.module.ts',
  'apps/api/src/notifications/notification-events.controller.ts',
  'apps/api/src/notifications/notification-events-read.service.ts',
  'apps/web/app/notifications/events/NotificationEventsTable.tsx',
  'apps/web/app/notifications/events/notification-events.api.ts',
  'apps/web/app/notifications/events/page.tsx',
  'apps/web/e2e/notifications/notification-events-api-auth.spec.ts',
  'apps/web/e2e/notifications/notification-events-ui.spec.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/assertions.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/cases-auth.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/cases-list.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/cases-public.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/cleanup.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/fixtures.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/index.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/safety.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/setup.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/state.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/types.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

function getExactGitStatusPaths(repoRoot: string) {
  let output = '';
  try {
    output = execFileSync('git', ['status', '--short', '--untracked-files=all'], {
      cwd: repoRoot,
      encoding: 'utf8',
    }).trimEnd();
  } catch {
    return ['git-status-unavailable'];
  }

  if (!output.trim()) {
    return [];
  }

  return output.split(/\r?\n/).map((line) => line.slice(3).trim().replace(/\\/g, '/'));
}

export async function assertNotificationEventsApiAuthSafetyGate() {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getExactGitStatusPaths(repoRoot), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    return databaseBlocker;
  }

  return (await assertApiReachable(getApiURL())) ? null : 'api-health-unreachable';
}
