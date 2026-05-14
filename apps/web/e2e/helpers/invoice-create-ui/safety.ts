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
  'apps/api/src/main.ts',
  'apps/web/app/jobs/[id]/page.tsx',
  'apps/web/app/invoices/CreateInvoiceFromJobForm.tsx',
  'apps/web/app/invoices/create-invoice-api.ts',
  'apps/web/e2e/helpers/invoice-create-ui',
  'apps/web/e2e/invoices/invoice-create-ui.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

export async function assertInvoiceCreateUiSafetyGate() {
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

  const webURL = readEnv('PLAYWRIGHT_BASE_URL') || 'http://localhost:3000';
  if (!(await assertWebReachable(webURL))) {
    return 'web-login-unreachable';
  }

  return null;
}
