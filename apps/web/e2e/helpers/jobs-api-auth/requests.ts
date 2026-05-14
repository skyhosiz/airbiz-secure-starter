// RTE: API request helpers for jobs API auth E2E cases.
// Boundary: calls existing API endpoints only; no product jobs behavior.
import type { APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import type { JobCreateData } from './types';

export function getJobsList(request: APIRequestContext) {
  return request.get(`${getApiURL()}/jobs`);
}

export function getJobDetail(request: APIRequestContext, jobId: string) {
  return request.get(`${getApiURL()}/jobs/${jobId}`);
}

export function getJobFormOptions(request: APIRequestContext) {
  return request.get(`${getApiURL()}/jobs/form-options`);
}

export function createJob(request: APIRequestContext, data: JobCreateData) {
  return request.post(`${getApiURL()}/jobs`, { data });
}

export function updateJobStatus(request: APIRequestContext, jobId: string, status: 'IN_PROGRESS') {
  return request.patch(`${getApiURL()}/jobs/${jobId}/status`, { data: { status } });
}
