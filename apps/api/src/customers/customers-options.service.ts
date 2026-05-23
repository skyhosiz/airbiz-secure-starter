// RTE: Provides bounded customer option search for customer-related forms.
// Boundary: read-only form option data; must not expose full customer records.
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const CUSTOMER_OPTION_LIMIT = 20;

const CUSTOMER_OPTION_SELECT = {
  id: true,
  fullName: true,
  phone: true,
} satisfies Prisma.CustomerSelect;

function phoneLast4(phone: string) {
  return phone.slice(-4);
}

@Injectable()
export class CustomersOptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async searchCustomers(branchId: string, query = '') {
    const trimmedQuery = query.trim();
    const where: Prisma.CustomerWhereInput = trimmedQuery
      ? {
          branchId,
          OR: [
            { fullName: { contains: trimmedQuery, mode: 'insensitive' } },
            { phone: { contains: trimmedQuery, mode: 'insensitive' } },
          ],
        }
      : { branchId };

    const customers = await this.prisma.customer.findMany({
      where,
      orderBy: { fullName: 'asc' },
      take: CUSTOMER_OPTION_LIMIT,
      select: CUSTOMER_OPTION_SELECT,
    });

    return {
      limit: CUSTOMER_OPTION_LIMIT,
      customers: customers.map((customer) => ({
        id: customer.id,
        fullName: customer.fullName,
        phoneLast4: phoneLast4(customer.phone),
      })),
    };
  }
}
