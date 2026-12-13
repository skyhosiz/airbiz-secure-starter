// RTE: Browser proof for jobs create-form prefill from customer detail links.
// Boundary: E2E assertions only; production prefill validation stays in app code.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateJobsBrowserContext } from './browser-session';
import { futureScheduledStart } from './fixtures';
import { getJobsApiAuthFixturesOrFail } from './state';
import { getJobFormCustomerRelations, searchJobFormCustomers } from './requests';
import type { JobFormCustomerRelations, JobFormCustomerSearch } from './types';

type UiContext = { context: BrowserContext; page: Page; request: APIRequestContext };

function isCustomerRelationsFor(url: string, customerId: string) {
  return url.includes('/jobs/form-options/customer-relations') && new URL(url).searchParams.get('customerId') === customerId;
}

async function getBranchACustomerName(request: APIRequestContext) {
  const { branchA } = getJobsApiAuthFixturesOrFail();
  const searchResponse = await searchJobFormCustomers(request, 'Jobs E2E Customer');
  expect(searchResponse.status()).toBe(200);
  const search = (await searchResponse.json()) as JobFormCustomerSearch;
  const customer = search.customers.find((candidate) => candidate.id === branchA.customerId);
  expect(customer, 'Branch A fixture customer should be searchable').toBeTruthy();
  return customer!.fullName;
}

export async function openCustomerDetailUnitPrefillLink({ context, page, request }: UiContext) {
  const { branchA, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  await authenticateJobsBrowserContext(request, context, dispatcherCredentials);
  const fullName = await getBranchACustomerName(request);

  const relationsResponse = await getJobFormCustomerRelations(request, branchA.customerId);
  expect(relationsResponse.status()).toBe(200);
  const relations = (await relationsResponse.json()) as JobFormCustomerRelations;
  expect(relations.serviceLocations.some((candidate) => candidate.id === branchA.serviceLocationId)).toBeTruthy();
  expect(relations.airconUnits.some((candidate) => candidate.id === branchA.airconUnitId)).toBeTruthy();

  await page.goto(`/customers/${branchA.customerId}`);
  const browserRelationsPromise = page.waitForResponse((response) => isCustomerRelationsFor(response.url(), branchA.customerId));
  await page.getByRole('link', { name: 'สร้างงานจากเครื่องนี้' }).click();
  const browserRelations = await browserRelationsPromise;
  expect(browserRelations.status()).toBe(200);

  const url = new URL(page.url());
  expect(url.pathname).toBe('/jobs');
  expect(url.searchParams.get('customerId')).toBe(branchA.customerId);
  expect(url.searchParams.get('serviceLocationId')).toBe(branchA.serviceLocationId);
  expect(url.searchParams.get('airconUnitId')).toBe(branchA.airconUnitId);
  await expect(page.getByText(`เลือกลูกค้าแล้ว: ${fullName}`)).toBeVisible();
  await expect(page.getByLabel('ที่อยู่บริการ')).toHaveValue(branchA.serviceLocationId);
  await expect(page.getByLabel('เครื่องแอร์')).toHaveValue(branchA.airconUnitId);
}

export async function ignoreInconsistentPrefillQuery({ context, page, request }: UiContext) {
  const { branchA, branchB, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  await authenticateJobsBrowserContext(request, context, dispatcherCredentials);
  const fullName = await getBranchACustomerName(request);

  const params = new URLSearchParams({
    customerId: branchA.customerId,
    serviceLocationId: branchB.serviceLocationId,
    airconUnitId: branchB.airconUnitId,
  });
  const browserRelationsPromise = page.waitForResponse((response) => isCustomerRelationsFor(response.url(), branchA.customerId));
  await page.goto(`/jobs?${params}`);
  const browserRelations = await browserRelationsPromise;
  expect(browserRelations.status()).toBe(200);

  await expect(page.getByText(`เลือกลูกค้าแล้ว: ${fullName}`)).toBeVisible();
  await expect(page.getByLabel('ที่อยู่บริการ')).toHaveValue('');
  await expect(page.getByLabel('เครื่องแอร์')).toHaveValue('');
  await page.getByLabel('ช่าง').selectOption(branchA.technicianId);
  await page.getByLabel('เวลานัด').fill(futureScheduledStart(2).toISOString().slice(0, 16));
  await expect(page.getByRole('button', { name: 'บันทึกงาน' })).toBeDisabled();
  await page.getByLabel('ที่อยู่บริการ').selectOption(branchA.serviceLocationId);
  await expect(page.getByRole('button', { name: 'บันทึกงาน' })).toBeEnabled();
}

export async function searchDuringPrefill({ context, page, request }: UiContext) {
  const { branchA, dispatcherCredentials } = getJobsApiAuthFixturesOrFail();
  await authenticateJobsBrowserContext(request, context, dispatcherCredentials);
  const fullName = await getBranchACustomerName(request);
  const matches = (r: { url(): string }) => isCustomerRelationsFor(r.url(), branchA.customerId);
  const pending = page.waitForRequest(matches);
  await page.route((url) => isCustomerRelationsFor(url.href, branchA.customerId), async (route) => {
    await page.getByLabel('ผลการค้นหาลูกค้า').waitFor();
    await route.continue();
  }, { times: 1 });
  await page.goto(`/jobs?customerId=${branchA.customerId}&serviceLocationId=${branchA.serviceLocationId}`);
  await pending;
  const prefill = page.waitForResponse(matches);
  await page.getByLabel('ค้นหาลูกค้า').fill(fullName);
  const response = await prefill;
  expect(response.status()).toBe(200);
  await response.finished();
  await page.getByLabel('ผลการค้นหาลูกค้า').getByRole('button', { name: fullName }).click();
  await expect(page.getByLabel('ที่อยู่บริการ')).toBeEnabled();
  await expect(page.getByLabel('ที่อยู่บริการ')).toHaveValue('');
}
