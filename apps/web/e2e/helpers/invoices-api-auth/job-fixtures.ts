// RTE: Invoices API auth customer/location/job fixture creation.
// Boundary: test-only local operational rows.
import { randomBytes } from 'node:crypto';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';
import { futureScheduledStart } from './credentials';

export async function createJobFixture(prisma: PrismaClientLike, branchId: string, suffix: string, label: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Invoices E2E Customer ${label} ${suffix}`,
      phone: `080${randomBytes(4).toString('hex').slice(0, 7)}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Invoices E2E Location ${label}`,
      addressLine1: `Invoices E2E Address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Invoice payment E2E ${label}`,
      scheduledStart: futureScheduledStart(1),
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  return job.id;
}
