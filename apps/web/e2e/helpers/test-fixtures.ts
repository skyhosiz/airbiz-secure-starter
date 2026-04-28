// RTE: Creates isolated E2E records through existing public APIs so mutation specs do not race on shared seed data.
// Boundary: Playwright test helper only; must not add backend endpoints, bypass validation, or mutate production UI logic.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from './auth';

export const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

type CustomerOption = {
  id: string;
  branchId: string;
};

type TechnicianOption = {
  id: string;
};

type JobFormOptions = {
  customers: CustomerOption[];
  technicians: TechnicianOption[];
};

type CreatedCustomer = {
  id: string;
  branchId: string;
};

type CreatedServiceLocation = {
  id: string;
};

type CreatedAirconUnit = {
  id: string;
};

type CreatedJob = {
  id: string;
  status: JobStatus;
};

export type IsolatedCustomerFixture = {
  apiURL: string;
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string;
};

export type IsolatedTechnicianJobFixture = IsolatedCustomerFixture & {
  technicianId: string;
  jobId: string;
  status: JobStatus;
};

export function getApiURL() {
  return process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
}

function uniqueSuffix() {
  return Date.now().toString();
}

async function getJobFormOptions(request: APIRequestContext, apiURL = getApiURL()) {
  const response = await request.get(`${apiURL}/jobs/form-options`);
  expect(response.ok(), `GET ${apiURL}/jobs/form-options should succeed`).toBeTruthy();

  return (await response.json()) as JobFormOptions;
}

async function getRequiredBranchId(request: APIRequestContext, apiURL = getApiURL()) {
  const options = await getJobFormOptions(request, apiURL);
  const customer = options.customers.find((candidate) => candidate.branchId);

  expect(customer, 'GET /jobs/form-options should include at least one customer with branchId for isolated fixtures').toBeTruthy();

  if (!customer) {
    throw new Error('missing customer with branchId for isolated fixture');
  }

  return customer.branchId;
}

async function getRequiredTechnicianId(request: APIRequestContext, apiURL = getApiURL()) {
  const options = await getJobFormOptions(request, apiURL);
  const technician = options.technicians[0];

  expect(technician, 'GET /jobs/form-options should include at least one active technician for technician fixtures').toBeTruthy();

  if (!technician) {
    throw new Error('missing active technician for isolated fixture');
  }

  return technician.id;
}

export async function createIsolatedCustomerFixture(request: APIRequestContext): Promise<IsolatedCustomerFixture> {
  await authenticateApiRequest(request);

  const apiURL = getApiURL();
  const suffix = uniqueSuffix();
  const branchId = await getRequiredBranchId(request, apiURL);

  const customerResponse = await request.post(`${apiURL}/customers`, {
    data: {
      branchId,
      fullName: `E2E Customer ${suffix}`,
      phone: `+668${suffix.slice(-8)}`,
      notes: `E2E isolated customer ${suffix}`,
    },
  });
  expect(customerResponse.ok(), `POST ${apiURL}/customers should create isolated customer`).toBeTruthy();

  const customer = (await customerResponse.json()) as CreatedCustomer;
  expect(customer.id, 'created customer should include id').toBeTruthy();

  const locationResponse = await request.post(`${apiURL}/customers/${customer.id}/service-locations`, {
    data: {
      label: `E2E Location ${suffix}`,
      addressLine1: `E2E Address ${suffix}`,
      district: 'Bang Rak',
      province: 'Bangkok',
      postalCode: '10500',
    },
  });
  expect(locationResponse.ok(), `POST ${apiURL}/customers/${customer.id}/service-locations should create isolated location`).toBeTruthy();

  const serviceLocation = (await locationResponse.json()) as CreatedServiceLocation;
  expect(serviceLocation.id, 'created service location should include id').toBeTruthy();

  const unitResponse = await request.post(`${apiURL}/customers/${customer.id}/aircon-units`, {
    data: {
      serviceLocationId: serviceLocation.id,
      brand: `E2EBrand${suffix}`,
      model: `E2EModel${suffix}`,
      serialNumber: `E2ESN${suffix}`,
      btu: '12000',
      notes: `E2E isolated unit ${suffix}`,
    },
  });
  expect(unitResponse.ok(), `POST ${apiURL}/customers/${customer.id}/aircon-units should create isolated unit`).toBeTruthy();

  const airconUnit = (await unitResponse.json()) as CreatedAirconUnit;
  expect(airconUnit.id, 'created aircon unit should include id').toBeTruthy();

  return {
    apiURL,
    customerId: customer.id,
    serviceLocationId: serviceLocation.id,
    airconUnitId: airconUnit.id,
  };
}

export async function createIsolatedTechnicianJobFixture(
  request: APIRequestContext,
): Promise<IsolatedTechnicianJobFixture> {
  const customerFixture = await createIsolatedCustomerFixture(request);
  const suffix = uniqueSuffix();
  const technicianId = await getRequiredTechnicianId(request, customerFixture.apiURL);

  const jobResponse = await request.post(`${customerFixture.apiURL}/jobs`, {
    data: {
      branchId: await getRequiredBranchId(request, customerFixture.apiURL),
      customerId: customerFixture.customerId,
      serviceLocationId: customerFixture.serviceLocationId,
      airconUnitId: customerFixture.airconUnitId,
      technicianId,
      serviceType: `E2E technician job ${suffix}`,
      scheduledStart: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    },
  });
  expect(jobResponse.ok(), `POST ${customerFixture.apiURL}/jobs should create isolated technician job`).toBeTruthy();

  const job = (await jobResponse.json()) as CreatedJob;
  expect(job.id, 'created job should include id').toBeTruthy();
  expect(JOB_STATUSES.includes(job.status), 'created job should include a known status').toBeTruthy();

  return {
    ...customerFixture,
    technicianId,
    jobId: job.id,
    status: job.status,
  };
}
