import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import { uniqueRandomSuffix, uniqueThaiMobileNumber } from './fixture-identity';
import { createPrismaClient } from './prisma';
import type { IsolatedCustomerFixture } from './types';

export function getApiURL() {
  return process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
}

export async function createIsolatedCustomerFixture(request: APIRequestContext, branchIdOverride?: string): Promise<IsolatedCustomerFixture> {
  const branchId = branchIdOverride ?? (await authenticateApiRequest(request)).branchId;
  const apiURL = getApiURL();
  const suffix = uniqueRandomSuffix();
  const prisma = createPrismaClient();

  try {
    const customer = await prisma.customer.create({
      data: {
        branchId,
        fullName: `E2E Customer ${suffix}`,
        phone: uniqueThaiMobileNumber(),
        notes: `E2E isolated customer ${suffix}`,
      },
      select: { id: true, branchId: true },
    });
    expect(customer.id, 'created customer should include id').toBeTruthy();

    const serviceLocation = await prisma.serviceLocation.create({
      data: {
        customerId: customer.id,
        label: `E2E Location ${suffix}`,
        addressLine1: `E2E Address ${suffix}`,
        district: 'Bang Rak',
        province: 'Bangkok',
        postalCode: '10500',
      },
      select: { id: true },
    });
    expect(serviceLocation.id, 'created service location should include id').toBeTruthy();

    const airconUnit = await prisma.airconUnit.create({
      data: {
        customerId: customer.id,
        serviceLocationId: serviceLocation.id,
        brand: `E2EBrand${suffix}`,
        model: `E2EModel${suffix}`,
        serialNumber: `E2ESN${suffix}`,
        btu: 12000,
        notes: `E2E isolated unit ${suffix}`,
      },
      select: { id: true },
    });
    expect(airconUnit.id, 'created aircon unit should include id').toBeTruthy();

    return {
      apiURL,
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      airconUnitId: airconUnit.id,
    };
  } finally {
    await prisma.$disconnect();
  }
}
