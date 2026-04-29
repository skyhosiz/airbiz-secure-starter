import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type CreateServiceLocationData = {
  label: string;
  addressLine1: string;
  addressLine2?: string;
  district: string;
  province: string;
  postalCode: string;
  latitude?: string;
  longitude?: string;
};

type CreateAirconUnitData = {
  serviceLocationId: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  btu?: string;
  notes?: string;
};

type UpdateAirconUnitData = {
  brand?: string;
  model?: string;
  serialNumber?: string;
  btu?: string;
  notes?: string;
};

function optionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function optionalPositiveIntText(value?: string) {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }

  if (!/^[1-9]\d*$/.test(trimmed)) {
    throw new BadRequestException('btu must be a positive integer');
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) {
    throw new BadRequestException('btu is too large');
  }

  return parsed;
}

function optionalDecimalText(value?: string) {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }

  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    throw new BadRequestException('latitude and longitude must be valid decimal numbers');
  }

  return trimmed;
}

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(branchId: string) {
    return this.prisma.customer.findMany({
      where: { branchId },
      orderBy: { createdAt: 'desc' },
      include: {
        locations: {
          select: {
            id: true,
            label: true,
            addressLine1: true,
            district: true,
            province: true,
            postalCode: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  async findOne(branchId: string, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, branchId },
      include: {
        locations: {
          select: {
            id: true,
            label: true,
            addressLine1: true,
            addressLine2: true,
            district: true,
            province: true,
            postalCode: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        jobs: {
          select: {
            id: true,
            serviceType: true,
            scheduledStart: true,
            scheduledEnd: true,
            status: true,
            serviceLocation: {
              select: { label: true },
            },
            technician: {
              select: { fullName: true },
            },
          },
          orderBy: { scheduledStart: 'desc' },
        },
        units: {
          select: {
            id: true,
            serviceLocationId: true,
            brand: true,
            model: true,
            serialNumber: true,
            btu: true,
            notes: true,
            serviceLocation: {
              select: { label: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!customer) {
      throw new NotFoundException('customer id does not exist');
    }

    return customer;
  }

  create(branchId: string, data: Omit<Prisma.CustomerCreateInput, 'branch'>) {
    return this.prisma.customer.create({
      data: {
        ...data,
        branch: { connect: { id: branchId } },
      },
    });
  }

  async createServiceLocation(branchId: string, customerId: string, data: CreateServiceLocationData) {
    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, branchId },
      select: { id: true },
    });

    if (!customer) {
      throw new NotFoundException('customer id does not exist');
    }

    return this.prisma.serviceLocation.create({
      data: {
        customer: { connect: { id: customerId } },
        label: data.label,
        addressLine1: data.addressLine1,
        addressLine2: optionalText(data.addressLine2),
        district: data.district,
        province: data.province,
        postalCode: data.postalCode,
        latitude: optionalDecimalText(data.latitude),
        longitude: optionalDecimalText(data.longitude),
      },
    });
  }

  async createAirconUnit(branchId: string, customerId: string, data: CreateAirconUnitData) {
    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, branchId },
      select: { id: true },
    });

    if (!customer) {
      throw new NotFoundException('customer id does not exist');
    }

    const serviceLocation = await this.prisma.serviceLocation.findFirst({
      where: {
        id: data.serviceLocationId,
        customerId,
        customer: { branchId },
      },
      select: { customerId: true },
    });

    if (!serviceLocation) {
      throw new BadRequestException('serviceLocationId does not exist for customer');
    }

    return this.prisma.airconUnit.create({
      data: {
        customer: { connect: { id: customerId } },
        serviceLocation: { connect: { id: data.serviceLocationId } },
        brand: optionalText(data.brand),
        model: optionalText(data.model),
        serialNumber: optionalText(data.serialNumber),
        btu: optionalPositiveIntText(data.btu),
        notes: optionalText(data.notes),
      },
    });
  }

  async updateAirconUnit(branchId: string, customerId: string, unitId: string, data: UpdateAirconUnitData) {
    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, branchId },
      select: { id: true },
    });

    if (!customer) {
      throw new NotFoundException('customer id does not exist');
    }

    const unit = await this.prisma.airconUnit.findFirst({
      where: {
        id: unitId,
        customerId,
        customer: { branchId },
      },
      select: { customerId: true },
    });

    if (!unit) {
      throw new BadRequestException('airconUnitId does not exist for customer');
    }

    const updateData: Prisma.AirconUnitUpdateInput = {};
    if (data.brand !== undefined) {
      updateData.brand = optionalText(data.brand);
    }
    if (data.model !== undefined) {
      updateData.model = optionalText(data.model);
    }
    if (data.serialNumber !== undefined) {
      updateData.serialNumber = optionalText(data.serialNumber);
    }
    if (data.btu !== undefined) {
      updateData.btu = optionalPositiveIntText(data.btu);
    }
    if (data.notes !== undefined) {
      updateData.notes = optionalText(data.notes);
    }

    return this.prisma.airconUnit.update({
      where: { id: unitId },
      data: updateData,
    });
  }
}
