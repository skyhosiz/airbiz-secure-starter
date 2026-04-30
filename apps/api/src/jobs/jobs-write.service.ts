// RTE: Handles dispatcher job mutations and relation consistency checks for job writes.
// Boundary: create/status write logic only; must not serve read pages, technician workflows, or photo files.
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus, Prisma, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobsWriteService {
  constructor(private readonly prisma: PrismaService) {}

  async create(branchId: string, data: Omit<Prisma.JobCreateInput, 'branch'>) {
    const customerId = data.customer.connect?.id;
    const serviceLocationId = data.serviceLocation.connect?.id;
    const airconUnitId = data.airconUnit?.connect?.id;
    const technicianId = data.technician?.connect?.id;

    if (!customerId || !serviceLocationId) {
      throw new BadRequestException('customerId and serviceLocationId are required');
    }

    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, branchId },
      select: { id: true },
    });

    if (!customer) {
      throw new BadRequestException('customerId does not exist');
    }

    const serviceLocation = await this.prisma.serviceLocation.findFirst({
      where: {
        id: serviceLocationId,
        customer: { branchId },
      },
      select: { customerId: true },
    });

    if (!serviceLocation) {
      throw new BadRequestException('serviceLocationId does not exist');
    }

    if (serviceLocation.customerId !== customerId) {
      throw new BadRequestException('serviceLocationId does not belong to customerId');
    }

    if (airconUnitId) {
      const airconUnit = await this.prisma.airconUnit.findFirst({
        where: {
          id: airconUnitId,
          customer: { branchId },
        },
        select: { customerId: true, serviceLocationId: true },
      });

      if (!airconUnit) {
        throw new BadRequestException('airconUnitId does not exist');
      }

      if (airconUnit.customerId !== customerId) {
        throw new BadRequestException('airconUnitId does not belong to customerId');
      }

      if (airconUnit.serviceLocationId !== serviceLocationId) {
        throw new BadRequestException('airconUnitId does not belong to serviceLocationId');
      }
    }

    if (technicianId) {
      const technician = await this.prisma.user.findFirst({
        where: {
          id: technicianId,
          branchId,
          role: UserRole.TECHNICIAN,
          isActive: true,
        },
        select: { id: true },
      });

      if (!technician) {
        throw new BadRequestException('technicianId does not exist or does not belong to branch');
      }
    }

    return this.prisma.job.create({
      data: {
        ...data,
        branch: { connect: { id: branchId } },
      },
    });
  }

  async updateStatus(id: string, branchId: string, status: JobStatus) {
    const job = await this.prisma.job.findFirst({
      where: { id, branchId },
      select: { id: true },
    });

    if (!job) {
      throw new NotFoundException('job id does not exist');
    }

    return this.prisma.job.update({
      where: { id },
      data: { status },
    });
  }
}
