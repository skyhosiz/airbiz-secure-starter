// RTE: Handles read-only dispatcher job queries and job form option loading.
// Boundary: read queries only; must not mutate jobs, validate write payloads, or access photo files.
import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { JOB_DETAIL_SELECT, JOB_LIST_INCLUDE } from './job-query-shapes';

@Injectable()
export class JobsReadService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.job.findMany({
      orderBy: { scheduledStart: 'desc' },
      include: JOB_LIST_INCLUDE,
    });
  }

  async findOne(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      select: JOB_DETAIL_SELECT,
    });

    if (!job) {
      throw new NotFoundException('job id does not exist');
    }

    return job;
  }

  async getFormOptions() {
    const [customers, serviceLocations, airconUnits, technicians] = await Promise.all([
      this.prisma.customer.findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, branchId: true, fullName: true, phone: true },
      }),
      this.prisma.serviceLocation.findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, customerId: true, label: true, addressLine1: true },
      }),
      this.prisma.airconUnit.findMany({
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
        where: { role: UserRole.TECHNICIAN, isActive: true },
        orderBy: { fullName: 'asc' },
        select: { id: true, fullName: true },
      }),
    ]);

    return { customers, serviceLocations, airconUnits, technicians };
  }
}
