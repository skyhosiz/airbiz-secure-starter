// RTE: UI behavior cases for jobs form option dependent loading.
// Boundary: browser proof only; uses existing create-job API and local/dev fixture data.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateJobsBrowserContext } from './browser-session';
import { futureScheduledStart } from './fixtures';
import { getJobsApiAuthFixturesOrFail, jobsApiAuthState } from './state';
import { getJobFormCustomerRelations, getJobFormOptionsBootstrap, searchJobFormCustomers } from './requests';
import type { CreatedJob, JobFormBootstrap, JobFormCustomerRelations, JobFormCustomerSearch } from './types';

type UiContext = {
  context: BrowserContext;
  page: Page;
  request: APIRequestContext;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isCustomerSearchFor(url: string, query: string) {
  return url.includes('/jobs/form-options/customers') && new URL(url).searchParams.get('query') === query;
}

function isCreateJobRequest(url: string) {
  return new URL(url).pathname === '/jobs';
}

export async function createJobThroughDependentForm({ context, page, request }: UiContext) {
  const { branchA, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  await authenticateJobsBrowserContext(request, context, dispatcherCredentials);

  const customerSearchResponse = await searchJobFormCustomers(request, 'Jobs E2E Customer');
  expect(customerSearchResponse.status()).toBe(200);
  const customerSearch = (await customerSearchResponse.json()) as JobFormCustomerSearch;
  const customer = customerSearch.customers.find((candidate) => candidate.id === branchA.customerId);
  expect(customer, 'Branch A fixture customer should be searchable').toBeTruthy();
  const exactSearchResponse = await searchJobFormCustomers(request, customer!.fullName);
  expect(exactSearchResponse.status()).toBe(200);
  const exactSearch = (await exactSearchResponse.json()) as JobFormCustomerSearch;
  expect(exactSearch.customers.some((candidate) => candidate.id === branchA.customerId)).toBeTruthy();

  const relationsResponse = await getJobFormCustomerRelations(request, branchA.customerId);
  expect(relationsResponse.status()).toBe(200);
  const relations = (await relationsResponse.json()) as JobFormCustomerRelations;
  const serviceLocation = relations.serviceLocations.find((candidate) => candidate.id === branchA.serviceLocationId);
  const airconUnit = relations.airconUnits.find((candidate) => candidate.id === branchA.airconUnitId);
  expect(serviceLocation, 'Branch A fixture service location should load after customer select').toBeTruthy();
  expect(airconUnit, 'Branch A fixture aircon unit should load after customer select').toBeTruthy();

  const bootstrapResponse = await getJobFormOptionsBootstrap(request);
  expect(bootstrapResponse.status()).toBe(200);
  const bootstrap = (await bootstrapResponse.json()) as JobFormBootstrap;
  const technician = bootstrap.technicians.find((candidate) => candidate.id === branchA.technicianId);
  expect(technician, 'Branch A fixture technician should be in bootstrap').toBeTruthy();

  await page.goto('/jobs');
  const searchInput = page.getByLabel('ค้นหาลูกค้า');
  await expect(searchInput).toBeEnabled();
  const browserSearchResponse = page.waitForResponse((response) => isCustomerSearchFor(response.url(), customer!.fullName));
  await searchInput.fill(customer!.fullName);
  const browserSearch = await browserSearchResponse;
  expect(browserSearch.status(), 'browser customer search should succeed').toBe(200);
  const browserSearchPayload = (await browserSearch.json()) as JobFormCustomerSearch;
  expect(browserSearchPayload.customers.some((candidate) => candidate.id === branchA.customerId)).toBeTruthy();
  const customerButton = page.getByRole('button', { name: new RegExp(escapeRegex(customer!.fullName)) });
  await expect(customerButton).toBeVisible();
  await customerButton.click();
  await expect(page.getByLabel('ผลการค้นหาลูกค้า')).toBeHidden();
  await expect(page.getByText(`เลือกลูกค้าแล้ว: ${customer!.fullName}`)).toBeVisible();
  await page.getByLabel('ที่อยู่บริการ').selectOption(serviceLocation!.id);
  await page.getByLabel('เครื่องแอร์').selectOption(airconUnit!.id);
  await page.getByLabel('ช่าง').selectOption(technician!.id);
  await page.getByLabel('ประเภทงาน').fill(`E2E dependent form ${Date.now()}`);
  await page.getByLabel('เวลานัด').fill(futureScheduledStart(2).toISOString().slice(0, 16));
  const createResponsePromise = page.waitForResponse(
    (response) => response.request().method() === 'POST' && isCreateJobRequest(response.url()),
  );
  await page.getByRole('button', { name: 'บันทึกงาน' }).click();
  const createResponse = await createResponsePromise;
  expect(createResponse.status(), 'browser POST /jobs should create the job').toBe(201);
  const createdJob = (await createResponse.json()) as CreatedJob;
  jobsApiAuthState.createdJobIds.push(createdJob.id);

  await expect(page.getByText(/สร้างงาน E2E dependent form .* สำเร็จ/)).toBeVisible();
}
