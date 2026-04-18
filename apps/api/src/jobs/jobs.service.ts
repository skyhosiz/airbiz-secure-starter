import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, JobStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.job.findMany({
      orderBy: { scheduledStart: 'desc' },
      include: {
        customer: {
          select: { fullName: true },
        },
        serviceLocation: {
          select: { label: true },
        },
        technician: {
          select: { fullName: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const job = await this.prisma.job.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        serviceType: true,
        scheduledStart: true,
        scheduledEnd: true,
        customer: {
          select: { fullName: true },
        },
        serviceLocation: {
          select: { label: true },
        },
        technician: {
          select: { fullName: true },
        },
      },
    });

    if (!job) {
      throw new NotFoundException('job id does not exist');
    }

    return job;
  }

  async getFormOptions() {
    const [customers, serviceLocations, technicians] = await Promise.all([
      this.prisma.customer.findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, branchId: true, fullName: true, phone: true },
      }),
      this.prisma.serviceLocation.findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, customerId: true, label: true, addressLine1: true },
      }),
      this.prisma.user.findMany({
        where: { role: UserRole.TECHNICIAN, isActive: true },
        orderBy: { fullName: 'asc' },
        select: { id: true, fullName: true },
      }),
    ]);

    return { customers, serviceLocations, technicians };
  }

  async create(data: Prisma.JobCreateInput) {
    const customerId = data.customer.connect?.id;
    const serviceLocationId = data.serviceLocation.connect?.id;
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
