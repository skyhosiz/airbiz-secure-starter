// RTE: Verifies dispatcher jobs API session and role gates from self-contained local/dev fixtures.
// Boundary: API authorization checks only; helper setup creates safety-gated E2E data and does not alter app logic.
import { test } from '@playwright/test';
import {
  allowDispatcherListAndDetailReads,
  cleanupJobsApiAuthFixtures,
  createJobThroughDependentForm,
  createJobsUnderDispatcherBranch,
  enforceBranchADispatcherScopeAgainstBranchBFixtures,
  ignoreInconsistentPrefillQuery,
  openCustomerDetailUnitPrefillLink,
  rejectTechnicianDispatcherReads,
  rejectUnauthenticatedDispatcherReads,
  scopeDependentJobFormOptionsToDispatcherBranch,
  scopeJobFormOptionsToDispatcherBranch,
  searchDuringPrefill,
  setupJobsApiAuthFixtures,
  updateJobsStatusUnderDispatcherBranch,
} from '../helpers/jobs-api-auth';

test.describe.configure({ mode: 'serial' });

test.beforeAll(setupJobsApiAuthFixtures);
test.afterAll(cleanupJobsApiAuthFixtures);

test('jobs API rejects unauthenticated dispatcher reads', async ({ request }) => {
  await rejectUnauthenticatedDispatcherReads(request);
});

test('jobs API rejects technician dispatcher reads', async ({ request }) => {
  await rejectTechnicianDispatcherReads(request);
});

test('jobs API allows dispatcher list and detail reads', async ({ request }) => {
  await allowDispatcherListAndDetailReads(request);
});

test('jobs form options are scoped to the dispatcher session branch', async ({ request }) => {
  await scopeJobFormOptionsToDispatcherBranch(request);
});

test('dependent jobs form options are capped and scoped to the dispatcher session branch', async ({ request }) => {
  await scopeDependentJobFormOptionsToDispatcherBranch(request);
});

test('jobs API creates jobs under the dispatcher session branch', async ({ request }) => {
  await createJobsUnderDispatcherBranch(request);
});

test('jobs API status updates are scoped to dispatcher branch jobs', async ({ request }) => {
  await updateJobsStatusUnderDispatcherBranch(request);
});

test('jobs API enforces Branch A dispatcher scope against explicit Branch B fixture records', async ({ request }) => {
  await enforceBranchADispatcherScopeAgainstBranchBFixtures(request);
});

test('jobs page creates a job through dependent form option loading', async ({ context, page, request }) => {
  await createJobThroughDependentForm({ context, page, request });
});

test('customer detail unit link opens jobs with valid prefilled context', async ({ context, page, request }) => {
  await openCustomerDetailUnitPrefillLink({ context, page, request });
});

test('jobs page ignores inconsistent prefill query params', async ({ context, page, request }) => {
  await ignoreInconsistentPrefillQuery({ context, page, request });
});

test('manual customer search takes precedence over a late prefill', async ({ context, page, request }) => {
  await searchDuringPrefill({ context, page, request });
});
