import { randomBytes } from 'node:crypto';
import { setupState } from './state';
import type { PrismaClientLike } from './types';

function futureScheduledStart(offsetHours = 1) {
  return new Date(Date.now() + offsetHours * 60 * 60 * 1000);
}

export async function createJobFixture(prisma: PrismaClientLike, branchId: string, suffix: string, label: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Invoice Create Customer ${label} ${suffix}`,
      phone: `081${randomBytes(4).toString('hex').slice(0, 7)}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Invoice Create Location ${label}`,
      addressLine1: `Invoice Create Address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Invoice Create ${label}`,
      scheduledStart: futureScheduledStart(1),
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  return job.id;
}
