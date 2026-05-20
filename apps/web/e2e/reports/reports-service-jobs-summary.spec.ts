// RTE: Verifies the service jobs summary report through self-contained local/dev fixtures.
// Boundary: focused report API/UI coverage only; helper setup must not rely on seed credentials.
import { test } from '@playwright/test';
import {
  applyServiceJobsSummaryFilters,
  capServiceJobsSummaryDrilldown,
  cleanupReportsServiceJobsSummaryFixtures,
  denyTechnicianServiceJobsSummaryUi,
  renderDispatcherServiceJobsSummaryCards,
  reportDispatcherCountsAreBranchScoped,
  rejectTechnicianReportRequests,
  rejectUnauthenticatedReportRequests,
  setupReportsServiceJobsSummaryFixtures,
} from '../helpers/reports-service-jobs-summary';

test.describe.configure({ mode: 'serial' });

test.beforeAll(setupReportsServiceJobsSummaryFixtures);
test.afterAll(cleanupReportsServiceJobsSummaryFixtures);

test('service jobs summary API rejects unauthenticated requests', async ({ request }) => {
  await rejectUnauthenticatedReportRequests(request);
});

test('service jobs summary API rejects technician requests', async ({ request }) => {
  await rejectTechnicianReportRequests(request);
});

test('service jobs summary API returns branch-scoped dispatcher counts', async ({ request }) => {
  await reportDispatcherCountsAreBranchScoped(request);
});

test('service jobs summary API applies status and date range filters', async ({ request }) => {
  await applyServiceJobsSummaryFilters(request);
});

test('service jobs summary drilldown is capped while totals remain full', async ({ request }) => {
  await capServiceJobsSummaryDrilldown(request);
});

test('dispatcher UI renders service jobs summary cards', async ({ context, page, request }) => {
  await renderDispatcherServiceJobsSummaryCards(context, page, request);
});

test('technician UI receives report access denied state', async ({ context, page, request }) => {
  await denyTechnicianServiceJobsSummaryUi(context, page, request);
});
