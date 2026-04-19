import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, JobStatus, UserRole } from '@prisma/client';
import { randomBytes, randomUUID } from 'crypto';
import { mkdir, rm, stat, writeFile } from 'fs/promises';
import { extname, join, normalize, resolve, sep } from 'path';
import { PrismaService } from '../prisma/prisma.service';

const PHOTO_TYPES = ['BEFORE', 'AFTER', 'ISSUE', 'OTHER'] as const;
const PHOTO_MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const PHOTO_EXTENSION_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
const PHOTO_SIZE_LIMIT_BYTES = 5 * 1024 * 1024;

type PhotoType = (typeof PHOTO_TYPES)[number];
type UploadPhotoFile = {
  buffer?: Buffer;
  mimetype?: string;
  size?: number;
};

@Injectable()
export class JobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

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
        _count: {
          select: { photos: true },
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

  async uploadTechnicianPhoto(technicianId: string, jobId: string, photoType: string, photo?: UploadPhotoFile) {
    await this.ensureTechnician(technicianId);

    const job = await this.prisma.job.findFirst({
      where: { id: jobId, technicianId },
      select: { id: true },
    });

    if (!job) {
      throw new NotFoundException('job id does not exist for technician');
    }

    if (!PHOTO_TYPES.includes(photoType as PhotoType)) {
      throw new BadRequestException('photoType must be BEFORE, AFTER, ISSUE, or OTHER');
    }

    if (!photo?.buffer || !photo.mimetype || typeof photo.size !== 'number') {
      throw new BadRequestException('photo file is required');
    }

    if (photo.size <= 0) {
      throw new BadRequestException('photo file is empty');
    }

    if (photo.size > PHOTO_SIZE_LIMIT_BYTES) {
      throw new BadRequestException('photo file must be 5 MB or smaller');
    }

    const extension = PHOTO_MIME_TO_EXTENSION[photo.mimetype];

    if (!extension) {
      throw new BadRequestException('photo file must be image/jpeg, image/png, or image/webp');
    }

    const uploadLocalDir = this.config.get<string>('UPLOAD_LOCAL_DIR')?.trim();

    if (!uploadLocalDir) {
      throw new InternalServerErrorException('UPLOAD_LOCAL_DIR is required for dev photo uploads');
    }

    const uploadRoot = resolve(uploadLocalDir);
    const photoId = randomUUID();
    const randomSuffix = randomBytes(8).toString('hex');
    const objectKey = `job-photos/${job.id}/${photoId}-${randomSuffix}.${extension}`;
    const relativePath = normalize(objectKey);
    const targetPath = resolve(uploadRoot, relativePath);

    if (targetPath !== uploadRoot && !targetPath.startsWith(`${uploadRoot}${sep}`)) {
      throw new InternalServerErrorException('invalid upload path');
    }

    await mkdir(join(uploadRoot, 'job-photos', job.id), { recursive: true });
    await writeFile(targetPath, photo.buffer);

    try {
      return await this.prisma.jobPhoto.create({
        data: {
          id: photoId,
          jobId: job.id,
          objectKey,
          photoType,
        },
        select: {
          id: true,
          jobId: true,
          objectKey: true,
          photoType: true,
          createdAt: true,
        },
      });
    } catch (caught) {
      await rm(targetPath, { force: true }).catch(() => undefined);
      throw caught;
    }
  }

  async getTechnicianPhotoFile(technicianId: string, jobId: string, photoId: string) {
    await this.ensureTechnician(technicianId);

    const photo = await this.prisma.jobPhoto.findFirst({
      where: {
        id: photoId,
        jobId,
        job: { technicianId },
      },
      select: {
        objectKey: true,
      },
    });

    if (!photo) {
      throw new NotFoundException('photo id does not exist for technician job');
    }

    const uploadLocalDir = this.config.get<string>('UPLOAD_LOCAL_DIR')?.trim();

    if (!uploadLocalDir) {
      throw new InternalServerErrorException('UPLOAD_LOCAL_DIR is required for dev photo view');
    }

    const uploadRoot = resolve(uploadLocalDir);
    const relativePath = normalize(photo.objectKey);
    const filePath = resolve(uploadRoot, relativePath);

    if (filePath !== uploadRoot && !filePath.startsWith(`${uploadRoot}${sep}`)) {
      throw new InternalServerErrorException('invalid photo path');
    }

    const contentType = PHOTO_EXTENSION_TO_MIME[extname(photo.objectKey).toLowerCase()];

    if (!contentType) {
      throw new InternalServerErrorException('unsupported stored photo type');
    }

    try {
      const fileStat = await stat(filePath);

      if (!fileStat.isFile()) {
        throw new NotFoundException('photo file does not exist');
      }
    } catch (caught) {
      if (caught instanceof NotFoundException) {
        throw caught;
      }

      throw new NotFoundException('photo file does not exist');
    }

    return { filePath, contentType };
  }
}
