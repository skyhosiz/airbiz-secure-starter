// RTE: Branch-scope behavior cases for jobs API auth E2E.
// Boundary: verifies existing branch isolation behavior only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import {
  expectBranchARelationsDoNotUseBranchB,
  expectBranchBExcludedFromFormOptions,
  expectFormOptionsScopedToBranch,
  selectBranchARelations,
} from './assertions';
import { futureScheduledStart } from './fixtures';
import {
  createJob,
  getJobDetail,
  getJobFormOptions,
  getJobsList,
  updateJobStatus,
} from './requests';
import { getJobsApiAuthFixturesOrFail, jobsApiAuthState } from './state';
import type { CreatedJob, JobFormOptions, JobListItem } from './types';

export async function scopeJobFormOptionsToDispatcherBranch(request: APIRequestContext) {
  const { branchA, branchB, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  const identity = await authenticateApiRequest(request, dispatcherCredentials);
  expect(identity.branchId).toBe(branchA.branchId);

  const optionsResponse = await getJobFormOptions(request);
  expect(optionsResponse.status()).toBe(200);

  const options = (await optionsResponse.json()) as JobFormOptions;
  expectFormOptionsScopedToBranch(options, branchA, branchB, identity.branchId);
}


export async function enforceBranchADispatcherScopeAgainstBranchBFixtures(request: APIRequestContext) {
  const { branchA, branchB, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  const identity = await authenticateApiRequest(request, dispatcherCredentials);
  expect(identity.branchId === branchA.branchId, 'authenticated dispatcher must belong to Branch A').toBeTruthy();
  expect(identity.branchId === branchB.branchId, 'authenticated dispatcher must not belong to Branch B').toBeFalsy();

  const listResponse = await getJobsList(request);
  expect(listResponse.status()).toBe(200);
  const jobs = (await listResponse.json()) as JobListItem[];
  expect(Array.isArray(jobs), 'GET /jobs should return an array').toBeTruthy();
  expect(jobs.some((job) => job.id === branchB.jobId), 'GET /jobs must not include the Branch B job').toBeFalsy();

  const detailResponse = await getJobDetail(request, branchB.jobId);
  expect(detailResponse.status()).toBe(404);
  const outOfScopeStatusResponse = await updateJobStatus(request, branchB.jobId, 'IN_PROGRESS');
  expect(outOfScopeStatusResponse.status()).toBe(404);

  const optionsResponse = await getJobFormOptions(request);
  expect(optionsResponse.status()).toBe(200);
  const options = (await optionsResponse.json()) as JobFormOptions;
  expectBranchBExcludedFromFormOptions(options, branchB);

  const branchARelations = selectBranchARelations(options, branchB);
  expectBranchARelationsDoNotUseBranchB(branchARelations, branchB);

  const legacyBranchIdCreateResponse = await createJob(request, {
    branchId: branchB.branchId,
    customerId: branchARelations.customerId,
    serviceLocationId: branchARelations.serviceLocationId,
    airconUnitId: branchARelations.airconUnitId,
    technicianId: branchARelations.technicianId,
    serviceType: `E2E cross-branch legacy branchId ${Date.now()}`,
    scheduledStart: futureScheduledStart(1).toISOString(),
  });
  expect(legacyBranchIdCreateResponse.status()).toBe(201);

  const createdJob = (await legacyBranchIdCreateResponse.json()) as CreatedJob;
  expect(createdJob.id, 'created same-branch job should include id').toBeTruthy();
  jobsApiAuthState.createdJobIds.push(createdJob.id);
  expect(createdJob.branchId === branchA.branchId, 'created job must use authenticated Branch A').toBeTruthy();
  expect(createdJob.branchId === branchB.branchId, 'created job must not use legacy Branch B client branchId').toBeFalsy();

  const branchBRelationCreateResponse = await createJob(request, {
    branchId: branchB.branchId,
    customerId: branchB.customerId,
    serviceLocationId: branchB.serviceLocationId,
    airconUnitId: branchB.airconUnitId,
    technicianId: branchB.technicianId,
    serviceType: `E2E rejected Branch B relation job ${Date.now()}`,
    scheduledStart: futureScheduledStart(1).toISOString(),
  });
  expect(branchBRelationCreateResponse.status()).toBe(400);
}
