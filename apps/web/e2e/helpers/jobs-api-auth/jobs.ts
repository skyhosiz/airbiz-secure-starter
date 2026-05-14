// RTE: Job create and status behavior cases for jobs API auth E2E.
// Boundary: invokes existing jobs API endpoints only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import { futureScheduledStart } from './fixtures';
import { createJob, updateJobStatus } from './requests';
import { getJobsApiAuthFixturesOrFail, jobsApiAuthState } from './state';
import type { BranchFixture, CreatedJob, JobCreateData } from './types';

function branchScopedJobPayload(branchA: BranchFixture, branchB: BranchFixture, serviceType: string): JobCreateData {
  return {
    branchId: branchB.branchId,
    customerId: branchA.customerId,
    serviceLocationId: branchA.serviceLocationId,
    airconUnitId: branchA.airconUnitId,
    technicianId: branchA.technicianId,
    serviceType,
    scheduledStart: futureScheduledStart(1).toISOString(),
  };
}

export async function createJobsUnderDispatcherBranch(request: APIRequestContext) {
  const { branchA, branchB, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  const identity = await authenticateApiRequest(request, dispatcherCredentials);
  expect(identity.branchId).toBe(branchA.branchId);

  const createResponse = await createJob(
    request,
    branchScopedJobPayload(branchA, branchB, `E2E branch scoped job ${Date.now()}`),
  );
  expect(createResponse.status()).toBe(201);

  const job = (await createResponse.json()) as CreatedJob;
  expect(job.id).toBeTruthy();
  jobsApiAuthState.createdJobIds.push(job.id);
  expect(job.branchId).toBe(identity.branchId);
}

export async function updateJobsStatusUnderDispatcherBranch(request: APIRequestContext) {
  const { branchA, branchB, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  await authenticateApiRequest(request, dispatcherCredentials);

  const createResponse = await createJob(
    request,
    branchScopedJobPayload(branchA, branchB, `E2E branch scoped status job ${Date.now()}`),
  );
  expect(createResponse.status()).toBe(201);

  const job = (await createResponse.json()) as CreatedJob;
  expect(job.id).toBeTruthy();
  jobsApiAuthState.createdJobIds.push(job.id);

  const updateResponse = await updateJobStatus(request, job.id, 'IN_PROGRESS');
  expect(updateResponse.status()).toBe(200);

  const updatedJob = (await updateResponse.json()) as CreatedJob;
  expect(updatedJob.id).toBe(job.id);
  expect(updatedJob.status).toBe('IN_PROGRESS');
}
