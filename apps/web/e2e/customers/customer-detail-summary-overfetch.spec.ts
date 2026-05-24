import { expect, test } from '@playwright/test';
import { authenticateApiRequest, authenticateBrowserContext, getApiURL } from '../helpers/auth';
import {
  createCustomerDetailSummaryFixture,
  deleteCustomerDetailSummaryFixture,
  type CustomerDetailSummaryFixture,
  type DetailSummaryPayload,
} from '../helpers/customer-detail-summary';

test.describe('customer detail-summary hardening', () => {
  let fixture: CustomerDetailSummaryFixture | null = null;

  test.afterEach(async () => {
    await deleteCustomerDetailSummaryFixture(fixture);
    fixture = null;
  });

  test('guards branch scope and returns bounded explicit detail data', async ({ request }) => {
    const apiURL = getApiURL();
    const unauthenticated = await request.get(`${apiURL}/customers/not-real/detail-summary`);
    expect(unauthenticated.status()).toBe(401);

    fixture = await createCustomerDetailSummaryFixture();

    for (const role of ['OWNER', 'ADMIN', 'DISPATCHER'] as const) {
      await authenticateApiRequest(request, fixture.credentials[role]);
      const roleResponse = await request.get(`${apiURL}/customers/${fixture.customerId}/detail-summary`);
      expect(roleResponse.status(), `${role} should read customer detail-summary`).toBe(200);
    }

    const summaryResponse = await request.get(`${apiURL}/customers/${fixture.customerId}/detail-summary`);
    const summary = (await summaryResponse.json()) as DetailSummaryPayload;
    expect(summary.customer.id).toBe(fixture.customerId);
    expect(summary.customer).not.toHaveProperty('lineUserId');
    expect(summary.customer).not.toHaveProperty('marketingOptIn');
    expect(summary.customer).not.toHaveProperty('createdAt');
    expect(summary.customer).not.toHaveProperty('updatedAt');
    expect(summary.rowLimit).toBe(50);
    expect(summary.jobs).toHaveLength(50);
    expect(summary.metrics.totalJobs).toBe(55);
    expect(summary.metrics.activeJobCount).toBe(28);
    expect(summary.metrics.unassignedJobCount).toBe(55);
    expect(summary.metrics.locationCount).toBe(1);
    expect(summary.metrics.unitCount).toBe(1);
    expect(summary.units).toHaveLength(1);
    expect(summary.locations).toHaveLength(1);

    const foreignResponse = await request.get(`${apiURL}/customers/${fixture.foreignCustomerId}/detail-summary`);
    expect(foreignResponse.status()).toBe(404);

    const legacyResponse = await request.get(`${apiURL}/customers/${fixture.customerId}`);
    expect(legacyResponse.status()).toBe(200);
    const legacy = (await legacyResponse.json()) as Record<string, unknown>;
    expect(legacy).toHaveProperty('lineUserId');
    expect(Array.isArray(legacy.jobs)).toBeTruthy();
  });

  test('rejects technician reads', async ({ request }) => {
    const apiURL = getApiURL();
    fixture = await createCustomerDetailSummaryFixture();
    await authenticateApiRequest(request, fixture.credentials.TECHNICIAN);
    const response = await request.get(`${apiURL}/customers/not-real/detail-summary`);
    expect(response.status()).toBe(403);
  });

  test('renders full metrics, capped job copy, job link, and editable visible units', async ({ context, page, request }) => {
    const apiURL = getApiURL();
    fixture = await createCustomerDetailSummaryFixture();
    await authenticateBrowserContext(request, context, fixture.credentials.DISPATCHER);

    await page.goto(`/customers/${fixture.customerId}`);
    await expect(page.locator('.summary-card').filter({ hasText: 'งานทั้งหมด' }).locator('.summary-card__value')).toHaveText('55');
    await expect(page.getByText('แสดงงานล่าสุด 50 รายการจากทั้งหมด 55 รายการ')).toBeVisible();
    const jobLink = page.locator(`a[href="/jobs/${fixture.jobId}"]`, { hasText: fixture.serviceType });
    await expect(jobLink).toBeVisible();

    const nextBrand = `SEC04Edited${Date.now()}`;
    const brandInput = page.locator(`#airconUnitBrand-${fixture.unitId}`);
    await brandInput.fill(nextBrand);
    await brandInput.locator('xpath=ancestor::form').locator('button[type="submit"]').click();
    await expect(page.getByText(nextBrand)).toBeVisible();

    const createResponse = await request.post(`${apiURL}/customers/${fixture.customerId}/aircon-units`, {
      data: { serviceLocationId: fixture.locationId, brand: 'SEC04', model: 'Created' },
    });
    expect(createResponse.status()).toBe(201);
    const createdUnit = (await createResponse.json()) as { id: string };
    fixture.createdUnitIds.push(createdUnit.id);
  });
});
