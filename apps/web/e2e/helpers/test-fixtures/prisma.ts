import { createRequire } from 'node:module';
import { join } from 'node:path';
import { getRepoRoot } from '../safety-gate';
import type { JobStatus } from './types';

type PrismaClientLike = {
  customer: {
    create(args: {
      data: {
        branchId: string;
        fullName: string;
        phone: string;
        notes: string;
      };
      select: { id: true; branchId: true };
    }): Promise<{ id: string; branchId: string }>;
  };
  serviceLocation: {
    create(args: {
      data: {
        customerId: string;
        label: string;
        addressLine1: string;
        district: string;
        province: string;
        postalCode: string;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
  };
  airconUnit: {
    create(args: {
      data: {
        customerId: string;
        serviceLocationId: string;
        brand: string;
        model: string;
        serialNumber: string;
        btu: number;
        notes: string;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
  };
  job: {
    create(args: {
      data: {
        branchId: string;
        customerId: string;
        serviceLocationId: string;
        airconUnitId: string;
        technicianId: string;
        serviceType: string;
        scheduledStart: Date;
      };
      select: { id: true; status: true };
    }): Promise<{ id: string; status: JobStatus }>;
  };
  user: {
    create(args: {
      data: {
        branchId: string;
        fullName: string;
        email: string;
        passwordHash: string;
        passwordResetRequired: boolean;
        passwordChangedAt: null;
        passwordResetRequiredAt: null;
        passwordResetExpiresAt: null;
        role: 'TECHNICIAN';
        isActive: boolean;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: string } }): Promise<unknown>;
  };
  auditLog: {
    deleteMany(args: {
      where: {
        OR: Array<{ userId: string } | { entityId: string }>;
      };
    }): Promise<unknown>;
  };
  $disconnect(): Promise<void>;
};

export function createPrismaClient(): PrismaClientLike {
  const loadModule = createRequire(join(getRepoRoot(), 'apps/api/package.json'));
  const prismaModule = loadModule('@prisma/client') as { PrismaClient: new () => PrismaClientLike };
  return new prismaModule.PrismaClient();
}
