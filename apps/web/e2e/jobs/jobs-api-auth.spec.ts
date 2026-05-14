// RTE: Verifies dispatcher jobs API session and role gates from self-contained local/dev fixtures.
// Boundary: API authorization checks only; helper setup creates safety-gated E2E data and does not alter app logic.
import { test } from '@playwright/test';
import {
  allowDispatcherListAndDetailReads,
  cleanupJobsApiAuthFixtures,
  createJobsUnderDispatcherBranch,
  enforceBranchADispatcherScopeAgainstBranchBFixtures,
  rejectTechnicianDispatcherReads,
  rejectUnauthenticatedDispatcherReads,
  scopeJobFormOptionsToDispatcherBranch,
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

test('jobs API creates jobs under the dispatcher session branch', async ({ request }) => {
  await createJobsUnderDispatcherBranch(request);
});

test('jobs API status updates are scoped to dispatcher branch jobs', async ({ request }) => {
  await updateJobsStatusUnderDispatcherBranch(request);
});

test('jobs API enforces Branch A dispatcher scope against explicit Branch B fixture records', async ({ request }) => {
  await enforceBranchADispatcherScopeAgainstBranchBFixtures(request);
});
