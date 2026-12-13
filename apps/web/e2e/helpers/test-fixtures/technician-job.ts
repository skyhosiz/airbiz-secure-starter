import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getTechnicianAuthCredentials } from '../auth';
import { createIsolatedCustomerFixture } from './customer';
import { uniqueRandomSuffix } from './fixture-identity';
import { createPrismaClient } from './prisma';
import { JOB_STATUSES, type IsolatedTechnicianJobFixture } from './types';

export async function createIsolatedTechnicianJobFixture(
  request: APIRequestContext,
): Promise<IsolatedTechnicianJobFixture> {
  const technicianIdentity = await authenticateApiRequest(request, getTechnicianAuthCredentials());
  expect(technicianIdentity.role, 'technician fixture owner should be authenticated as TECHNICIAN').toBe('TECHNICIAN');

  const customerFixture = await createIsolatedCustomerFixture(request, technicianIdentity.branchId);
  expect(customerFixture.branchId, 'technician job fixture branch should match technician branch').toBe(technicianIdentity.branchId);
  const suffix = uniqueRandomSuffix();
  const technicianId = technicianIdentity.id;

  const prisma = createPrismaClient();

  try {
    const job = await prisma.job.create({
      data: {
        branchId: customerFixture.branchId,
        customerId: customerFixture.customerId,
        serviceLocationId: customerFixture.serviceLocationId,
        airconUnitId: customerFixture.airconUnitId,
        technicianId,
        serviceType: `E2E technician job ${suffix}`,
        scheduledStart: new Date(Date.now() + 60 * 60 * 1000),
      },
      select: { id: true, status: true },
    });
    expect(job.id, 'created job should include id').toBeTruthy();
    expect(JOB_STATUSES.includes(job.status), 'created job should include a known status').toBeTruthy();

    return {
      ...customerFixture,
      technicianId,
      jobId: job.id,
      status: job.status,
    };
  } finally {
    await prisma.$disconnect();
  }
}
