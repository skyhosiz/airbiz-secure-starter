// RTE: Dirty-path safety gate for SEC-01 technician branch-isolation E2E.
// Boundary: test safety metadata only; exact paths must not weaken app security.
import { getApiURL } from '../auth';
import { execFileSync } from 'node:child_process';
import { assertAllowedDirtyPaths, assertApiReachable, getRepoRoot, requireLocalDatabaseUrl } from '../safety-gate';

const ALLOWED_DIRTY_PATHS = new Set([
  'apps/api/src/jobs/job-photos.service.ts',
  'apps/api/src/jobs/jobs.controller.ts',
  'apps/api/src/jobs/jobs.service.ts',
  'apps/api/src/jobs/technician-access.service.ts',
  'apps/api/src/jobs/technician-jobs.service.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/cases-branch-access.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/cases-technician-access.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/cleanup.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/fixtures.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/index.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/prisma-types.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/requests.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/safety.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/setup.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/state.ts',
  'apps/web/e2e/helpers/technician-branch-isolation/types.ts',
  'apps/web/e2e/technicians/technician-branch-isolation.spec.ts',
]);

function normalizeGitStatusPath(pathValue: string) {
  return pathValue.replace(/\\/g, '/').replace(/^"\s*/, '').replace(/"\s*$/, '');
}

function parseGitStatusPath(line: string) {
  if (line.includes(' -> ')) {
    return line.split(' -> ').at(-1) ?? line;
  }

  return line.length >= 4 && line[2] === ' ' ? line.slice(3) : line.slice(2);
}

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

  return output
    .split(/\r?\n/)
    .map((line) => normalizeGitStatusPath(parseGitStatusPath(line).trimStart()))
    .filter(Boolean);
}

export async function assertTechnicianBranchIsolationSafetyGate() {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getExactGitStatusPaths(repoRoot), ALLOWED_DIRTY_PATHS);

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

  return null;
}
