// RTE: Dependent create-job form option branch-scope cases.
// Boundary: verifies bounded read endpoints only; no job mutation assertions.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import {
  expectBootstrapScopedToBranch,
  expectCustomerRelationsOnlySelectedCustomer,
  expectCustomerSearchScopedAndCapped,
} from './assertions';
import {
  getJobFormCustomerRelations,
  getJobFormOptionsBootstrap,
  searchJobFormCustomers,
} from './requests';
import { getJobsApiAuthFixturesOrFail } from './state';
import type { JobFormCustomerRelations, JobFormCustomerSearch } from './types';

export async function scopeDependentJobFormOptionsToDispatcherBranch(request: APIRequestContext) {
  const { branchA, branchB, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  const identity = await authenticateApiRequest(request, dispatcherCredentials);
  expect(identity.branchId).toBe(branchA.branchId);

  const bootstrapResponse = await getJobFormOptionsBootstrap(request);
  expect(bootstrapResponse.status()).toBe(200);
  expectBootstrapScopedToBranch(await bootstrapResponse.json(), branchA, branchB);

  const searchResponse = await searchJobFormCustomers(request, 'Jobs E2E Customer');
  expect(searchResponse.status()).toBe(200);
  expectCustomerSearchScopedAndCapped((await searchResponse.json()) as JobFormCustomerSearch, branchA, branchB);

  const relationsResponse = await getJobFormCustomerRelations(request, branchA.customerId);
  expect(relationsResponse.status()).toBe(200);
  expectCustomerRelationsOnlySelectedCustomer((await relationsResponse.json()) as JobFormCustomerRelations, branchA);

  const crossBranchRelationsResponse = await getJobFormCustomerRelations(request, branchB.customerId);
  expect(crossBranchRelationsResponse.status()).toBe(404);
}
