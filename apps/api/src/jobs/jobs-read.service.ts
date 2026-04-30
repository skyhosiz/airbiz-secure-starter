// RTE: Handles read-only dispatcher job queries and job form option loading.
// Boundary: read queries only; must not mutate jobs, validate write payloads, or access photo files.
import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JOB_DETAIL_SELECT, JOB_LIST_INCLUDE } from './job-query-shapes';

@Injectable()
export class JobsReadService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(branchId: string) {
    return this.prisma.job.findMany({
      where: { branchId },
      orderBy: { scheduledStart: 'desc' },
      include: JOB_LIST_INCLUDE,
    });
  }

  async findOne(id: string, branchId: string) {
    const job = await this.prisma.job.findFirst({
      where: { id, branchId },
      select: JOB_DETAIL_SELECT,
    });

    if (!job) {
      throw new NotFoundException('job id does not exist');
    }

    return job;
  }

  async getFormOptions(branchId: string) {
    const [customers, serviceLocations, airconUnits, technicians] = await Promise.all([
      this.prisma.customer.findMany({
        where: { branchId },
        orderBy: { createdAt: 'desc' },
        select: { id: true, branchId: true, fullName: true, phone: true },
      }),
      this.prisma.serviceLocation.findMany({
        where: { customer: { branchId } },
        orderBy: { createdAt: 'desc' },
        select: { id: true, customerId: true, label: true, addressLine1: true },
      }),
      this.prisma.airconUnit.findMany({
        where: { customer: { branchId } },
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
      this.prisma.user.findMany({
        where: { role: UserRole.TECHNICIAN, isActive: true, branchId },
        orderBy: { fullName: 'asc' },
        select: { id: true, fullName: true },
      }),
    ]);

    return { customers, serviceLocations, airconUnits, technicians };
  }
}
