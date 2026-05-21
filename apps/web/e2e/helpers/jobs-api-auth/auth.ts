// RTE: Auth and read behavior cases for jobs API auth E2E.
// Boundary: verifies existing API authorization behavior only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import { getJobsApiAuthFixturesOrFail, skipIfJobsApiAuthSetupBlocked } from './state';
import {
  getJobDetail,
  getJobFormCustomerRelations,
  getJobFormOptionsBootstrap,
  getJobsList,
  searchJobFormCustomers,
} from './requests';
import type { JobListItem } from './types';

export async function rejectUnauthenticatedDispatcherReads(request: APIRequestContext) {
  skipIfJobsApiAuthSetupBlocked();

  const listResponse = await getJobsList(request);
  expect(listResponse.status()).toBe(401);

  const detailResponse = await getJobDetail(request, 'not-a-real-job-id');
  expect(detailResponse.status()).toBe(401);

  const bootstrapResponse = await getJobFormOptionsBootstrap(request);
  expect(bootstrapResponse.status()).toBe(401);

  const searchResponse = await searchJobFormCustomers(request, 'Jobs E2E Customer');
  expect(searchResponse.status()).toBe(401);

  const relationsResponse = await getJobFormCustomerRelations(request, 'not-a-real-customer-id');
  expect(relationsResponse.status()).toBe(401);
}

export async function rejectTechnicianDispatcherReads(request: APIRequestContext) {
  const { branchA, technicianCredentials } = getJobsApiAuthFixturesOrFail();
  await authenticateApiRequest(request, technicianCredentials);

  const response = await getJobsList(request);
  expect(response.status()).toBe(403);

  const bootstrapResponse = await getJobFormOptionsBootstrap(request);
  expect(bootstrapResponse.status()).toBe(403);

  const searchResponse = await searchJobFormCustomers(request, 'Jobs E2E Customer');
  expect(searchResponse.status()).toBe(403);

  const relationsResponse = await getJobFormCustomerRelations(request, branchA.customerId);
  expect(relationsResponse.status()).toBe(403);
}

export async function allowDispatcherListAndDetailReads(request: APIRequestContext) {
  const { branchA, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  const identity = await authenticateApiRequest(request, dispatcherCredentials);
  expect(identity.branchId).toBe(branchA.branchId);

  const listResponse = await getJobsList(request);
  expect(listResponse.status()).toBe(200);

  const jobs = (await listResponse.json()) as JobListItem[];
  expect(jobs.every((job) => job.branchId === identity.branchId)).toBeTruthy();
  expect(jobs.some((job) => job.id === branchA.jobId), 'GET /jobs should include the spec-created Branch A job').toBeTruthy();

  const detailResponse = await getJobDetail(request, branchA.jobId);
  expect(detailResponse.status()).toBe(200);
}
