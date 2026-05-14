// RTE: Auth and RBAC behavior cases for service jobs summary report E2E.
// Boundary: verifies existing report API authorization behavior only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import { getServiceJobsSummary, getServiceJobsSummaryDrilldown } from './requests';
import {
  getReportsServiceJobsSummaryFixtureOrFail,
  skipIfReportsServiceJobsSummaryBlocked,
} from './state';

export async function rejectUnauthenticatedReportRequests(request: APIRequestContext) {
  skipIfReportsServiceJobsSummaryBlocked();

  const response = await getServiceJobsSummary(request);
  expect(response.status()).toBe(401);

  const drilldownResponse = await getServiceJobsSummaryDrilldown(request);
  expect(drilldownResponse.status()).toBe(401);
}

export async function rejectTechnicianReportRequests(request: APIRequestContext) {
  const fixture = getReportsServiceJobsSummaryFixtureOrFail();
  await authenticateApiRequest(request, fixture.technicianCredentials);

  const response = await getServiceJobsSummary(request);
  expect(response.status()).toBe(403);

  const drilldownResponse = await getServiceJobsSummaryDrilldown(request);
  expect(drilldownResponse.status()).toBe(403);
}
