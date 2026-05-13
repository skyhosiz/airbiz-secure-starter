// RTE: Safety gate assertion for local/dev invoice/payment E2E fixture setup.
// Boundary: read-only environment checks; does not mutate app state.
import { getApiURL } from './auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from './safety-gate';

export async function assertPaymentFixtureSafetyGate(
  allowedDirtyPaths: ReadonlySet<string>,
  options?: { apiUnreachableBlocker?: string; webUnreachableBlocker?: string; webURL?: string },
) {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(repoRoot), allowedDirtyPaths);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    return databaseBlocker;
  }

  if (!(await assertApiReachable(getApiURL()))) {
    return options?.apiUnreachableBlocker ?? 'api-health-unreachable';
  }

  if (!(await assertWebReachable(options?.webURL ?? process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'))) {
    return options?.webUnreachableBlocker ?? 'web-health-unreachable';
  }

  return null;
}
