// RTE: Status and date filter behavior case for service jobs summary report E2E.
// Boundary: verifies existing report filter behavior only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import { expectCompletedDateFilter, expectDrilldownLimit, expectScheduledStatusFilter } from './assertions';
import {
  completedDateReportQuery,
  getServiceJobsSummary,
  getServiceJobsSummaryDrilldown,
  overflowReportQuery,
  scheduledStatusReportQuery,
} from './requests';
import { getReportsServiceJobsSummaryFixtureOrFail } from './state';
import type { ServiceJobDrilldownRow, ServiceJobsSummary } from './types';

export async function applyServiceJobsSummaryFilters(request: APIRequestContext) {
  const fixture = getReportsServiceJobsSummaryFixtureOrFail();
  await authenticateApiRequest(request, fixture.dispatcherCredentials);

  const statusResponse = await getServiceJobsSummary(request, scheduledStatusReportQuery);
  expect(statusResponse.status()).toBe(200);
  const statusSummary = (await statusResponse.json()) as ServiceJobsSummary;

  const statusDrilldownResponse = await getServiceJobsSummaryDrilldown(request, scheduledStatusReportQuery);
  expect(statusDrilldownResponse.status()).toBe(200);
  const statusRows = (await statusDrilldownResponse.json()) as ServiceJobDrilldownRow[];
  expectScheduledStatusFilter(statusSummary, statusRows, fixture);

  const dateResponse = await getServiceJobsSummary(request, completedDateReportQuery);
  expect(dateResponse.status()).toBe(200);
  const dateSummary = (await dateResponse.json()) as ServiceJobsSummary;

  const dateDrilldownResponse = await getServiceJobsSummaryDrilldown(request, completedDateReportQuery);
  expect(dateDrilldownResponse.status()).toBe(200);
  const dateRows = (await dateDrilldownResponse.json()) as ServiceJobDrilldownRow[];
  expectCompletedDateFilter(dateSummary, dateRows, fixture);
}

export async function capServiceJobsSummaryDrilldown(request: APIRequestContext) {
  const fixture = getReportsServiceJobsSummaryFixtureOrFail();
  await authenticateApiRequest(request, fixture.dispatcherCredentials);

  const summaryResponse = await getServiceJobsSummary(request, overflowReportQuery);
  expect(summaryResponse.status()).toBe(200);
  const summary = (await summaryResponse.json()) as ServiceJobsSummary;

  const drilldownResponse = await getServiceJobsSummaryDrilldown(request, overflowReportQuery);
  expect(drilldownResponse.status()).toBe(200);
  const rows = (await drilldownResponse.json()) as ServiceJobDrilldownRow[];
  expectDrilldownLimit(summary, rows, fixture);
}
