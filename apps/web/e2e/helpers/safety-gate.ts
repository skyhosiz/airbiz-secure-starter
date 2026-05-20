// RTE: Shared E2E safety-gate primitives for specs that create local/dev fixtures.
// Boundary: test helper only; does not start services, mutate DB, or print env values.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { INVOICE_PAYMENT_UI_PATCH_DIRTY_PATHS } from './payment-safety-gate';
import { E2E_STABILITY_PATCH_DIRTY_PATHS } from './e2e-stability-safety-gate';
export function getRepoRoot() {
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
  return (line.includes(' -> ') ? line.split(' -> ').at(-1) ?? line : line.length >= 4 && line[2] === ' ' ? line.slice(3) : line.slice(2)).trimStart();
}
function isIgnoredGeneratedPath(pathValue: string) {
  return (
    pathValue === 'apps/api/tsconfig.tsbuildinfo' ||
    pathValue === 'apps/web/tsconfig.tsbuildinfo' ||
    pathValue === 'apps/web/test-results/.last-run.json' ||
    pathValue.startsWith('apps/web/test-results/')
  );
}
export function getGitStatusPaths(repoRoot: string) {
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
export function assertAllowedDirtyPaths(paths: string[], allowedDirtyPaths: ReadonlySet<string>) {
  return paths.filter(
    (pathValue) =>
      !allowedDirtyPaths.has(pathValue) &&
      !INVOICE_PAYMENT_UI_PATCH_DIRTY_PATHS.includes(pathValue) &&
      !E2E_STABILITY_PATCH_DIRTY_PATHS.includes(pathValue) &&
      !isIgnoredGeneratedPath(pathValue),
  );
}
export function requireLocalDatabaseUrl(databaseUrl: string | undefined, nodeEnv: string | undefined) {
  const trimmedDatabaseUrl = databaseUrl?.trim() ?? '';
  if (!trimmedDatabaseUrl) {
    return 'database-url-missing';
  }
  if (nodeEnv?.trim() === 'production') {
    return 'node-env-production';
  }
  const lowerDatabaseUrl = trimmedDatabaseUrl.toLowerCase();
  const isLocalDevDatabaseUrl =
    lowerDatabaseUrl.includes('localhost') ||
    lowerDatabaseUrl.includes('127.0.0.1') ||
    lowerDatabaseUrl.includes('host.docker.internal') ||
    lowerDatabaseUrl.includes('dev') ||
    lowerDatabaseUrl.includes('test');
  return isLocalDevDatabaseUrl ? null : 'db-confidence-low';
}
async function endpointReachable(url: string) {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false;
  }
}
export async function assertApiReachable(apiUrl: string) {
  return endpointReachable(`${apiUrl}/health`);
}
export async function assertWebReachable(baseUrl: string) {
  return endpointReachable(`${baseUrl}/login`);
}
