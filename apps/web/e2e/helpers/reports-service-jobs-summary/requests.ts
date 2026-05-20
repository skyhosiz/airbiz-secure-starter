// RTE: API request helpers for service jobs summary report E2E cases.
// Boundary: calls existing report endpoints only; no product report behavior.
import type { APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';

export const baseReportQuery = 'from=2030-01-10&to=2030-01-12';
export const scheduledStatusReportQuery = `${baseReportQuery}&status=SCHEDULED`;
export const completedDateReportQuery = 'from=2030-01-11&to=2030-01-11';
export const overflowReportQuery = 'from=2030-01-20&to=2030-01-20';

export function getServiceJobsSummary(request: APIRequestContext, query = baseReportQuery) {
  return request.get(`${getApiURL()}/reports/service-jobs-summary?${query}`);
}

export function getServiceJobsSummaryDrilldown(request: APIRequestContext, query = baseReportQuery) {
  return request.get(`${getApiURL()}/reports/service-jobs-summary/jobs?${query}`);
}
