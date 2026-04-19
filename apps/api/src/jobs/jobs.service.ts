import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, JobStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureTechnician(technicianId: string) {
    const technician = await this.prisma.user.findUnique({
      where: { id: technicianId },
      select: { id: true, role: true },
    });

    if (!technician || technician.role !== UserRole.TECHNICIAN) {
      throw new NotFoundException('technician id does not exist');
    }
  }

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
        airconUnit: {
          select: {
            brand: true,
            model: true,
            serialNumber: true,
            btu: true,
          },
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
        airconUnit: {
          select: {
            brand: true,
            model: true,
            serialNumber: true,
            btu: true,
          },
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

  async findByTechnician(technicianId: string) {
    const technician = await this.prisma.user.findUnique({
      where: { id: technicianId },
      select: { id: true, role: true },
    });

    if (!technician || technician.role !== UserRole.TECHNICIAN) {
      throw new NotFoundException('technician id does not exist');
    }

    return this.prisma.job.findMany({
      where: { technicianId },
      orderBy: { scheduledStart: 'asc' },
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
        airconUnit: {
          select: {
            brand: true,
            model: true,
            serialNumber: true,
            btu: true,
          },
        },
        technician: {
          select: { fullName: true },
        },
      },
    });
  }

  async findTechnicianJobDetail(technicianId: string, jobId: string) {
    await this.ensureTechnician(technicianId);

    const job = await this.prisma.job.findFirst({
      where: { id: jobId, technicianId },
      select: {
        id: true,
        status: true,
        serviceType: true,
        scheduledStart: true,
        scheduledEnd: true,
        problemSummary: true,
        technicianNotes: true,
        customer: {
          select: { fullName: true },
        },
        serviceLocation: {
          select: { label: true },
        },
        airconUnit: {
          select: {
            brand: true,
            model: true,
            serialNumber: true,
            btu: true,
          },
        },
        technician: {
          select: { fullName: true },
        },
        photos: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            objectKey: true,
            photoType: true,
            createdAt: true,
          },
        },
      },
    });

    if (!job) {
      throw new NotFoundException('job id does not exist for technician');
    }

    return job;
  }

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

  async updateTechnicianNotes(technicianId: string, jobId: string, technicianNotes?: string) {
    await this.ensureTechnician(technicianId);

    const job = await this.prisma.job.findFirst({
      where: { id: jobId, technicianId },
      select: { id: true },
    });

    if (!job) {
      throw new NotFoundException('job id does not exist for technician');
    }

    const normalizedNotes = technicianNotes?.trim() || null;

    return this.prisma.job.update({
      where: { id: job.id },
      data: { technicianNotes: normalizedNotes },
      select: {
        id: true,
        technicianNotes: true,
      },
    });
  }

  async updateTechnicianStatus(technicianId: string, jobId: string, status: JobStatus) {
    await this.ensureTechnician(technicianId);

    const job = await this.prisma.job.findFirst({
      where: { id: jobId, technicianId },
      select: { id: true },
    });

    if (!job) {
      throw new NotFoundException('job id does not exist for technician');
    }

    return this.prisma.job.update({
      where: { id: job.id },
      data: { status },
      select: {
        id: true,
        status: true,
      },
    });
  }
}
