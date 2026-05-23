// RTE: Builds bounded customer list summaries for the customers page.
// Boundary: read-only branch-scoped list data; must not change customer detail behavior.
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const CUSTOMER_LIST_ROW_LIMIT = 50;

const CUSTOMER_LIST_SUMMARY_SELECT = {
  id: true,
  fullName: true,
  phone: true,
  _count: { select: { locations: true } },
  locations: {
    orderBy: { createdAt: 'desc' },
    take: 1,
    select: { label: true },
  },
} satisfies Prisma.CustomerSelect;

function phoneLast4(phone: string) {
  return phone.slice(-4);
}

@Injectable()
export class CustomersListSummaryService {
  constructor(private readonly prisma: PrismaService) {}

  async getListSummary(branchId: string) {
    const [totalCustomers, serviceLocationCount, customersWithoutServiceLocation, customers] = await Promise.all([
      this.prisma.customer.count({ where: { branchId } }),
      this.prisma.serviceLocation.count({ where: { customer: { branchId } } }),
      this.prisma.customer.count({ where: { branchId, locations: { none: {} } } }),
      this.prisma.customer.findMany({
        where: { branchId },
        orderBy: { createdAt: 'desc' },
        take: CUSTOMER_LIST_ROW_LIMIT,
        select: CUSTOMER_LIST_SUMMARY_SELECT,
      }),
    ]);

    return {
      totalCustomers,
      serviceLocationCount,
      customersWithoutServiceLocation,
      rowLimit: CUSTOMER_LIST_ROW_LIMIT,
      customers: customers.map((customer) => ({
        id: customer.id,
        fullName: customer.fullName,
        phoneLast4: phoneLast4(customer.phone),
        locationCount: customer._count.locations,
        latestLocationLabel: customer.locations[0]?.label ?? null,
      })),
    };
  }
}
