import { expect, test } from '@playwright/test';
import { authenticateApiRequest, getApiURL, getTechnicianAuthCredentials } from '../helpers/auth';
import {
  createCustomerListSummaryFixture,
  deleteCustomerListSummaryFixture,
  type CustomerListSummaryFixture,
} from '../helpers/customers-list-summary';
type CustomerListSummary = {
  totalCustomers: number;
  serviceLocationCount: number;
  customersWithoutServiceLocation: number;
  rowLimit: number;
  customers: Array<Record<string, unknown> & { id: string; fullName: string }>;
};
type LegacyCustomer = {
  id: string;
  branchId: string;
  phone?: string;
  notes?: string | null;
  locations?: unknown[];
};
test('customer list summary rejects unauthenticated and technician reads', async ({ request }) => {
  const apiURL = getApiURL();
  const unauthenticated = await request.get(`${apiURL}/customers/list-summary`);
  expect(unauthenticated.status()).toBe(401);
  await authenticateApiRequest(request, getTechnicianAuthCredentials());
  const technician = await request.get(`${apiURL}/customers/list-summary`);
  expect(technician.status()).toBe(403);
});
test('customer list summary is capped, aggregated, branch-scoped, and minimized', async ({ request }) => {
  const apiURL = getApiURL();
  const identity = await authenticateApiRequest(request);
  let fixture: CustomerListSummaryFixture | null = null;
  try {
    fixture = await createCustomerListSummaryFixture(identity.branchId);
    const legacyResponse = await request.get(`${apiURL}/customers`);
    expect(legacyResponse.status()).toBe(200);
    const legacyCustomers = (await legacyResponse.json()) as LegacyCustomer[];
    const legacyFixtureCustomer = legacyCustomers.find((customer) => customer.id === fixture?.branchCustomerIds[0]);
    expect(legacyFixtureCustomer?.branchId).toBe(identity.branchId);
    expect(legacyFixtureCustomer).toHaveProperty('phone');
    expect(legacyFixtureCustomer).toHaveProperty('notes');
    expect(legacyFixtureCustomer).toHaveProperty('locations');
    const summaryResponse = await request.get(`${apiURL}/customers/list-summary`);
    expect(summaryResponse.status()).toBe(200);
    const summary = (await summaryResponse.json()) as CustomerListSummary;
    expect(summary.rowLimit).toBe(50);
    expect(summary.customers.length).toBeLessThanOrEqual(summary.rowLimit);
    expect(summary.totalCustomers).toBeGreaterThanOrEqual(fixture.branchCustomerIds.length);
    expect(summary.totalCustomers).toBeGreaterThan(summary.customers.length);
    expect(summary.serviceLocationCount).toBeGreaterThanOrEqual(fixture.branchServiceLocationIds.length);
    expect(summary.customersWithoutServiceLocation).toBeGreaterThanOrEqual(
      fixture.branchCustomerIds.length - fixture.branchServiceLocationIds.length,
    );
    expect(summary.customers.some((customer) => customer.id === fixture?.foreignCustomerId)).toBeFalsy();
    for (const customer of summary.customers) {
      expect(customer).toHaveProperty('id');
      expect(customer).toHaveProperty('fullName');
      expect(customer).toHaveProperty('locationCount');
      expect(customer).not.toHaveProperty('phone');
      expect(customer).not.toHaveProperty('notes');
      expect(customer).not.toHaveProperty('email');
      expect(customer).not.toHaveProperty('lineUserId');
      expect(customer).not.toHaveProperty('locations');
    }
  } finally {
    await deleteCustomerListSummaryFixture(fixture);
  }
});
test('customer option search is bounded, branch-scoped, and minimized', async ({ request }) => {
  const apiURL = getApiURL();
  const identity = await authenticateApiRequest(request);
  let fixture: CustomerListSummaryFixture | null = null;
  try {
    fixture = await createCustomerListSummaryFixture(identity.branchId);
    const response = await request.get(`${apiURL}/customers/options`, { params: { query: fixture.searchableCustomerName } });
    expect(response.status()).toBe(200);
    const payload = (await response.json()) as { limit: number; customers: Array<Record<string, unknown> & { id: string }> };
    expect(payload.limit).toBe(20);
    expect(payload.customers.length).toBeLessThanOrEqual(payload.limit);
    expect(payload.customers.some((customer) => customer.id === fixture?.searchableCustomerId)).toBeTruthy();
    expect(payload.customers.some((customer) => customer.id === fixture?.foreignCustomerId)).toBeFalsy();
    for (const customer of payload.customers) {
      expect(customer).not.toHaveProperty('phone');
      expect(customer).not.toHaveProperty('notes');
      expect(customer).not.toHaveProperty('email');
      expect(customer).not.toHaveProperty('lineUserId');
      expect(customer).not.toHaveProperty('locations');
    }
  } finally {
    await deleteCustomerListSummaryFixture(fixture);
  }
});
