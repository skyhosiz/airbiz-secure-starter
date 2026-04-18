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

function optionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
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
}
