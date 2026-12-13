// RTE: Dirty-path safety gate for jobs API auth E2E fixtures.
// Boundary: test safety metadata only; does not relax jobs API auth behavior.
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
  'apps/api/src/jobs/jobs-form-options.controller.ts',
  'apps/api/src/jobs/jobs-form-options.service.ts',
  'apps/web/app/customers/[id]/CustomerAirconUnitsSection.tsx',
  'apps/web/app/customers/[id]/CustomerOperationalNextAction.tsx',
  'apps/web/app/customers/[id]/CustomerServiceLocationsSection.tsx',
  'apps/web/app/customers/[id]/customer-job-prefill-link.ts',
  'apps/web/app/customers/[id]/page.tsx',
  'apps/web/app/jobs/CreateJobCustomerField.tsx',
  'apps/web/app/jobs/CreateJobDetailsFields.tsx',
  'apps/web/app/jobs/CreateJobForm.tsx',
  'apps/web/app/jobs/CreateJobFormFields.tsx',
  'apps/web/app/jobs/CreateJobRelationFields.tsx',
  'apps/web/app/jobs/create-job-api.ts',
  'apps/web/app/jobs/create-job-initial-state.ts',
  'apps/web/app/jobs/create-job-prefill.ts',
  'apps/web/app/jobs/create-job.types.ts',
  'apps/web/app/jobs/job-form-dependent-initial-state.ts',
  'apps/web/app/jobs/job-form-options-api.ts',
  'apps/web/app/jobs/jobs-api-url.ts',
  'apps/web/app/jobs/jobs-page.api.ts',
  'apps/web/app/jobs/page.tsx',
  'apps/web/app/jobs/useCreateJobForm.ts',
  'apps/web/app/jobs/useCreateJobPrefill.ts',
  'apps/web/app/jobs/useJobFormDependentOptions.ts',
  'apps/web/app/styles/features/jobs.css',
  'apps/web/e2e/helpers/jobs-api-auth/assertions.ts',
  'apps/web/e2e/helpers/jobs-api-auth/auth.ts',
  'apps/web/e2e/helpers/jobs-api-auth/branch-scope.ts',
  'apps/web/e2e/helpers/jobs-api-auth/browser-session.ts',
  'apps/web/e2e/helpers/jobs-api-auth/customer-overflow.ts',
  'apps/web/e2e/helpers/jobs-api-auth/dependent-options.ts',
  'apps/web/e2e/helpers/jobs-api-auth/index.ts',
  'apps/web/e2e/helpers/jobs-api-auth/prefill.ts',
  'apps/web/e2e/helpers/jobs-api-auth/requests.ts',
  'apps/web/e2e/helpers/jobs-api-auth/safety.ts',
  'apps/web/e2e/helpers/jobs-api-auth/setup.ts',
  'apps/web/e2e/helpers/jobs-api-auth/types.ts',
  'apps/web/e2e/helpers/jobs-api-auth/ui.ts',
  'apps/web/e2e/jobs/jobs-api-auth.spec.ts',
]);

export async function assertJobsApiAuthSafetyGate() {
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
