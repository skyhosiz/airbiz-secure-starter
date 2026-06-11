// RTE: Provides bounded/dependent create-job form option queries.
// Boundary: read-only form option data; must not mutate jobs or change create-job validation.
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const CUSTOMER_SEARCH_LIMIT = 20;

const CUSTOMER_SEARCH_SELECT = {
  id: true,
  branchId: true,
  fullName: true,
  phone: true,
} satisfies Prisma.CustomerSelect;

@Injectable()
export class JobsFormOptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async getBootstrap(branchId: string) {
    const technicians = await this.prisma.user.findMany({
      where: { role: UserRole.TECHNICIAN, isActive: true, branchId },
      orderBy: { fullName: 'asc' },
      select: { id: true, fullName: true },
    });

    return { technicians };
  }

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
      take: CUSTOMER_SEARCH_LIMIT,
      select: CUSTOMER_SEARCH_SELECT,
    });

    return { customers, limit: CUSTOMER_SEARCH_LIMIT };
  }

  async getCustomerRelations(branchId: string, customerId: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, branchId },
      select: CUSTOMER_SEARCH_SELECT,
    });

    if (!customer) {
      throw new NotFoundException('customer id does not exist');
    }

    const [serviceLocations, airconUnits] = await Promise.all([
      this.prisma.serviceLocation.findMany({
        where: { customerId },
        orderBy: { createdAt: 'desc' },
        select: { id: true, customerId: true, label: true, addressLine1: true },
      }),
      this.prisma.airconUnit.findMany({
        where: { customerId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          customerId: true,
          serviceLocationId: true,
          brand: true,
          model: true,
          serialNumber: true,
          btu: true,
        },
      }),
    ]);

    return { customer, serviceLocations, airconUnits };
  }
}
