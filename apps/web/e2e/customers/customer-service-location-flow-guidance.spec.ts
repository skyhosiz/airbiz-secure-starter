import { expect, test, type APIRequestContext } from '@playwright/test';
import { authenticateBrowserContext, getApiURL } from '../helpers/auth';

type CreatedCustomer = {
  id: string;
  fullName: string;
};

type CreatedServiceLocation = {
  id: string;
  label: string;
};

type JobFormOptions = {
  technicians: Array<{ id: string; fullName: string }>;
};

async function createCustomer(request: APIRequestContext, apiURL: string, suffix: string, label: string) {
  const response = await request.post(`${apiURL}/customers`, {
    data: {
      branchId: 'client-branch-ignored',
      fullName: `CSL-1 ${label} ${suffix}`,
      phone: `+668${suffix.slice(-8)}`,
      notes: `CSL-1 local fixture ${label}`,
    },
  });
  expect(response.status(), `POST ${apiURL}/customers should create ${label}`).toBe(201);
  return (await response.json()) as CreatedCustomer;
}

async function createServiceLocation(request: APIRequestContext, apiURL: string, customerId: string, suffix: string) {
  const response = await request.post(`${apiURL}/customers/${customerId}/service-locations`, {
    data: {
      label: `CSL-1 Site ${suffix}`,
      addressLine1: `99 CSL Road ${suffix}`,
      district: 'เมือง',
      province: 'กรุงเทพมหานคร',
      postalCode: '10110',
    },
  });
  expect(response.status(), `POST ${apiURL}/customers/${customerId}/service-locations should create location`).toBe(201);
  return (await response.json()) as CreatedServiceLocation;
}

test('customer detail explains customer to service location to job next actions', async ({ context, page, request }) => {
  const apiURL = getApiURL();
  await authenticateBrowserContext(request, context);
  const suffix = Date.now().toString();

  const noLocationCustomer = await createCustomer(request, apiURL, suffix, 'No Location');
  await page.goto(`/customers/${noLocationCustomer.id}`);
  await expect(page.getByTestId('customer-operational-next-action')).toContainText('เพิ่มที่อยู่บริการก่อนสร้างงาน');
  await expect(page.getByTestId('customer-service-locations')).toContainText('เพิ่มที่อยู่บริการก่อนสร้างงาน');

  const noJobCustomer = await createCustomer(request, apiURL, `${suffix}1`, 'No Job');
  await createServiceLocation(request, apiURL, noJobCustomer.id, suffix);
  await page.goto(`/customers/${noJobCustomer.id}`);
  await expect(page.getByTestId('customer-operational-next-action')).toContainText('สร้างงานได้จากหน้า Jobs');
  await expect(page.getByTestId('customer-jobs')).toContainText('ไปที่หน้า Jobs แล้วเลือกลูกค้าและที่อยู่บริการนี้');

  const jobCustomer = await createCustomer(request, apiURL, `${suffix}2`, 'With Job');
  const location = await createServiceLocation(request, apiURL, jobCustomer.id, `${suffix}2`);
  const optionsResponse = await request.get(`${apiURL}/jobs/form-options`);
  expect(optionsResponse.ok(), `GET ${apiURL}/jobs/form-options should succeed`).toBeTruthy();
  const options = (await optionsResponse.json()) as JobFormOptions;
  const technician = options.technicians[0];
  expect(technician?.id, 'CSL-1 fixture requires at least one technician option').toBeTruthy();

  const serviceType = `CSL-1 cleaning ${suffix}`;
  const createJobResponse = await request.post(`${apiURL}/jobs`, {
    data: {
      customerId: jobCustomer.id,
      serviceLocationId: location.id,
      technicianId: technician.id,
      serviceType,
      scheduledStart: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
  });
  expect(createJobResponse.status(), `POST ${apiURL}/jobs should create CSL-1 fixture job`).toBe(201);

  await page.goto(`/customers/${jobCustomer.id}`);
  await expect(page.getByTestId('customer-operational-next-action')).toContainText('ตรวจงานเดิมด้านล่าง');
  await expect(page.getByRole('link', { name: serviceType })).toBeVisible();
});
