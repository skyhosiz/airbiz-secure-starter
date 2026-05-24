// RTE: Builds bounded customer detail summaries for the customer detail page.
// Boundary: read-only branch-scoped data; must not change legacy customer detail behavior.
import { Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const CUSTOMER_DETAIL_JOB_ROW_LIMIT = 50;
const ACTIVE_JOB_STATUSES = [JobStatus.EN_ROUTE, JobStatus.IN_PROGRESS];

const CUSTOMER_DETAIL_JOB_SELECT = {
  id: true,
  serviceType: true,
  scheduledStart: true,
  scheduledEnd: true,
  status: true,
  serviceLocation: { select: { label: true } },
  technician: { select: { fullName: true } },
} satisfies Prisma.JobSelect;

const CUSTOMER_DETAIL_UNIT_SELECT = {
  id: true,
  serviceLocationId: true,
  brand: true,
  model: true,
  serialNumber: true,
  btu: true,
  notes: true,
  serviceLocation: { select: { label: true } },
} satisfies Prisma.AirconUnitSelect;

const CUSTOMER_DETAIL_LOCATION_SELECT = {
  id: true,
  label: true,
  addressLine1: true,
  addressLine2: true,
  district: true,
  province: true,
  postalCode: true,
} satisfies Prisma.ServiceLocationSelect;

@Injectable()
export class CustomersDetailSummaryService {
  constructor(private readonly prisma: PrismaService) {}

  async getDetailSummary(branchId: string, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, branchId },
      select: { id: true, fullName: true, phone: true, notes: true },
    });

    if (!customer) {
      throw new NotFoundException('customer id does not exist');
    }

    const customerWhere = { customerId: id };
    const jobWhere = { customerId: id, branchId };
    const [locationCount, unitCount, totalJobs, activeJobCount, unassignedJobCount, locations, units, jobs] =
      await Promise.all([
        this.prisma.serviceLocation.count({ where: { customerId: id, customer: { branchId } } }),
        this.prisma.airconUnit.count({ where: { customerId: id, customer: { branchId } } }),
        this.prisma.job.count({ where: jobWhere }),
        this.prisma.job.count({ where: { ...jobWhere, status: { in: ACTIVE_JOB_STATUSES } } }),
        this.prisma.job.count({ where: { ...jobWhere, technicianId: null } }),
        this.prisma.serviceLocation.findMany({
          where: { ...customerWhere, customer: { branchId } },
          orderBy: { createdAt: 'desc' },
          select: CUSTOMER_DETAIL_LOCATION_SELECT,
        }),
        this.prisma.airconUnit.findMany({
          where: { ...customerWhere, customer: { branchId } },
          orderBy: { createdAt: 'desc' },
          select: CUSTOMER_DETAIL_UNIT_SELECT,
        }),
        this.prisma.job.findMany({
          where: jobWhere,
          orderBy: { scheduledStart: 'desc' },
          take: CUSTOMER_DETAIL_JOB_ROW_LIMIT,
          select: CUSTOMER_DETAIL_JOB_SELECT,
        }),
      ]);

    return {
      customer,
      metrics: { locationCount, unitCount, totalJobs, activeJobCount, unassignedJobCount },
      rowLimit: CUSTOMER_DETAIL_JOB_ROW_LIMIT,
      locations,
      units,
      jobs,
    };
  }
}
