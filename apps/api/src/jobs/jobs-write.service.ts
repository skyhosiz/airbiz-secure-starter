// RTE: Handles dispatcher job mutations and relation consistency checks for job writes.
// Boundary: create/status write logic only; must not serve read pages, technician workflows, or photo files.
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobsWriteService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.JobCreateInput) {
    const customerId = data.customer.connect?.id;
    const serviceLocationId = data.serviceLocation.connect?.id;
    const airconUnitId = data.airconUnit?.connect?.id;
    const technicianId = data.technician?.connect?.id;

    if (!customerId || !serviceLocationId) {
      throw new BadRequestException('customerId and serviceLocationId are required');
    }

    const serviceLocation = await this.prisma.serviceLocation.findUnique({
      where: { id: serviceLocationId },
      select: { customerId: true },
    });

    if (!serviceLocation) {
      throw new BadRequestException('serviceLocationId does not exist');
    }

    if (serviceLocation.customerId !== customerId) {
      throw new BadRequestException('serviceLocationId does not belong to customerId');
    }

    if (airconUnitId) {
      const airconUnit = await this.prisma.airconUnit.findUnique({
        where: { id: airconUnitId },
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
      const technician = await this.prisma.user.findUnique({
        where: { id: technicianId },
        select: { id: true },
      });

      if (!technician) {
        throw new BadRequestException('technicianId does not exist');
      }
    }

    return this.prisma.job.create({ data });
  }

  async updateStatus(id: string, status: JobStatus) {
    const job = await this.prisma.job.findUnique({
      where: { id },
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
