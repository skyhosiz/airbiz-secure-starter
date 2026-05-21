// RTE: Creates extra same-branch customers for bounded customer search proof.
// Boundary: local/dev E2E customer rows only; no jobs API behavior.
import { randomBytes } from 'node:crypto';
import { jobsApiAuthState } from './state';
import type { PrismaClientLike } from './types';

export async function createCustomerSearchOverflowFixtures(
  prisma: PrismaClientLike,
  branchId: string,
  suffix: string,
) {
  for (let index = 0; index < 24; index += 1) {
    const customer = await prisma.customer.create({
      data: {
        branchId,
        fullName: `Jobs E2E Customer Overflow ${index} ${suffix}`,
        phone: `081${randomBytes(4).toString('hex').slice(0, 7)}`,
      },
      select: { id: true },
    });
    jobsApiAuthState.createdCustomerIds.push(customer.id);
  }
}
