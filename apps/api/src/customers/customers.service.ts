import { BadRequestException, Injectable } from '@nestjs/common';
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

  findAll() {
    return this.prisma.customer.findMany({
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

  findOne(id: string) {
    return this.prisma.customer.findUnique({
      where: { id },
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
  }

  create(data: Prisma.CustomerCreateInput) {
    return this.prisma.customer.create({ data });
  }

  async createServiceLocation(customerId: string, data: CreateServiceLocationData) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
      select: { id: true },
    });

    if (!customer) {
      throw new BadRequestException('customerId does not exist');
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

  async createAirconUnit(customerId: string, data: CreateAirconUnitData) {
    const serviceLocation = await this.prisma.serviceLocation.findUnique({
      where: { id: data.serviceLocationId },
      select: { customerId: true },
    });

    if (!serviceLocation) {
      throw new BadRequestException('serviceLocationId does not exist');
    }

    if (serviceLocation.customerId !== customerId) {
      throw new BadRequestException('serviceLocationId does not belong to customerId');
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

  async updateAirconUnit(customerId: string, unitId: string, data: UpdateAirconUnitData) {
    const unit = await this.prisma.airconUnit.findUnique({
      where: { id: unitId },
      select: { customerId: true },
    });

    if (!unit) {
      throw new BadRequestException('airconUnitId does not exist');
    }

    if (unit.customerId !== customerId) {
      throw new BadRequestException('airconUnitId does not belong to customerId');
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
