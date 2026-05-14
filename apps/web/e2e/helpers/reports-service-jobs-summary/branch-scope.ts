// RTE: Branch-scope behavior case for service jobs summary report E2E.
// Boundary: verifies existing branch isolation behavior only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import { expectBranchScopedDrilldown, expectBranchScopedSummary } from './assertions';
import { getServiceJobsSummary, getServiceJobsSummaryDrilldown } from './requests';
import { getReportsServiceJobsSummaryFixtureOrFail } from './state';
import type { ServiceJobDrilldownRow, ServiceJobsSummary } from './types';

export async function reportDispatcherCountsAreBranchScoped(request: APIRequestContext) {
  const fixture = getReportsServiceJobsSummaryFixtureOrFail();
  const identity = await authenticateApiRequest(request, fixture.dispatcherCredentials);
  expect(identity.branchId).toBe(fixture.branchId);

  const response = await getServiceJobsSummary(request);
  expect(response.status()).toBe(200);

  const summary = (await response.json()) as ServiceJobsSummary;
  expectBranchScopedSummary(summary, fixture);

  const drilldownResponse = await getServiceJobsSummaryDrilldown(request);
  expect(drilldownResponse.status()).toBe(200);
  const rows = (await drilldownResponse.json()) as ServiceJobDrilldownRow[];
  expectBranchScopedDrilldown(rows, fixture);
}
