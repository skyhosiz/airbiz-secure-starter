// RTE: API response assertions for service jobs summary report E2E.
// Boundary: response checks only; no fixture setup or app behavior.
import { expect } from '@playwright/test';
import type { BranchFixture, ServiceJobDrilldownRow, ServiceJobsSummary } from './types';

export const SERVICE_JOB_DRILLDOWN_LIMIT = 50;

export function expectBaseSummary(summary: ServiceJobsSummary) {
  expect(summary.range).toEqual({ from: '2030-01-10', to: '2030-01-12' });
  expect(summary.totalJobs).toBe(3);
  expect(summary.byStatus.SCHEDULED).toBe(1);
  expect(summary.byStatus.EN_ROUTE).toBe(0);
  expect(summary.byStatus.IN_PROGRESS).toBe(0);
  expect(summary.byStatus.COMPLETED).toBe(1);
  expect(summary.byStatus.CANCELLED).toBe(1);
  expect(summary.assignedJobs).toBe(2);
  expect(summary.unassignedJobs).toBe(1);
  expect(summary.completedJobs).toBe(1);
  expect(summary.cancelledJobs).toBe(1);
  expect(summary.upcomingJobs).toBe(1);
}

export function expectBranchScopedSummary(summary: ServiceJobsSummary, fixture: BranchFixture) {
  expectBaseSummary(summary);
  expect(summary.totalJobs, 'Branch B fixture job must not be counted in Branch A report').not.toBe(4);
  expect(fixture.branchBJobId, 'Branch B fixture exists for branch-scope regression').toBeTruthy();
}

export function expectBranchScopedDrilldown(rows: ServiceJobDrilldownRow[], fixture: BranchFixture) {
  expect(rows).toHaveLength(3);
  expect(rows.map((row) => row.id)).toEqual([fixture.scheduledJobId, fixture.completedJobId, fixture.cancelledJobId]);
  expect(rows.some((row) => row.id === fixture.branchBJobId), 'Branch B job must not appear in drilldown').toBeFalsy();
  expect(rows.every((row) => row.customer.fullName && row.serviceLocation.label && row.serviceType)).toBeTruthy();
  expect(rows.some((row) => row.technician === null), 'drilldown should include unassigned display state').toBeTruthy();
}

export function expectScheduledStatusFilter(
  summary: ServiceJobsSummary,
  rows: ServiceJobDrilldownRow[],
  fixture: BranchFixture,
) {
  expect(summary.totalJobs).toBe(1);
  expect(summary.byStatus.SCHEDULED).toBe(1);
  expect(summary.byStatus.COMPLETED).toBe(0);
  expect(summary.byStatus.CANCELLED).toBe(0);
  expect(rows.map((row) => row.id)).toEqual([fixture.scheduledJobId]);
  expect(rows.every((row) => row.status === 'SCHEDULED')).toBeTruthy();
}

export function expectCompletedDateFilter(summary: ServiceJobsSummary, rows: ServiceJobDrilldownRow[], fixture: BranchFixture) {
  expect(summary.range).toEqual({ from: '2030-01-11', to: '2030-01-11' });
  expect(summary.totalJobs).toBe(1);
  expect(summary.byStatus.COMPLETED).toBe(1);
  expect(summary.byStatus.SCHEDULED).toBe(0);
  expect(summary.byStatus.CANCELLED).toBe(0);
  expect(rows.map((row) => row.id)).toEqual([fixture.completedJobId]);
  expect(rows.every((row) => row.scheduledStart.startsWith('2030-01-11'))).toBeTruthy();
}

export function expectDrilldownLimit(summary: ServiceJobsSummary, rows: ServiceJobDrilldownRow[], fixture: BranchFixture) {
  expect(fixture.overflowJobIds).toHaveLength(SERVICE_JOB_DRILLDOWN_LIMIT + 1);
  expect(summary.totalJobs).toBe(SERVICE_JOB_DRILLDOWN_LIMIT + 1);
  expect(summary.byStatus.SCHEDULED).toBe(SERVICE_JOB_DRILLDOWN_LIMIT + 1);
  expect(rows).toHaveLength(SERVICE_JOB_DRILLDOWN_LIMIT);
  expect(summary.totalJobs, 'summary totals must remain uncapped').toBeGreaterThan(rows.length);
  expect(rows.every((row) => row.status === 'SCHEDULED')).toBeTruthy();
}
