// RTE: Handles local-dev technician job photo upload and file lookup orchestration.
// Boundary: photo validation, filesystem safety, and JobPhoto metadata only; job page data stays elsewhere.
import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes, randomUUID } from 'crypto';
import { mkdir, rm, stat, writeFile } from 'fs/promises';
import { extname, join, normalize, resolve, sep } from 'path';
import { PrismaService } from '../prisma/prisma.service';
import {
  PHOTO_EXTENSION_TO_MIME,
  PHOTO_MIME_TO_EXTENSION,
  PHOTO_SIZE_LIMIT_BYTES,
  PHOTO_TYPES,
  PhotoType,
  UploadPhotoFile,
  assertJobPhotoSignature,
} from './job-photo.rules';
import { TechnicianAccessService } from './technician-access.service';

@Injectable()
export class JobPhotosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly technicianAccess: TechnicianAccessService,
  ) {}

  async uploadTechnicianPhoto(technicianId: string, jobId: string, branchId: string, photoType: string, photo?: UploadPhotoFile) {
    await this.technicianAccess.ensureTechnician(technicianId, branchId);
    const job = await this.technicianAccess.findAssignedJobOrThrow(technicianId, jobId, branchId);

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

    assertJobPhotoSignature(photo);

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
    await writeFile(targetPath, photo.buffer, { flag: 'wx' });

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

  async getTechnicianPhotoFile(technicianId: string, jobId: string, photoId: string, branchId: string) {
    await this.technicianAccess.ensureTechnician(technicianId, branchId);

    const photo = await this.prisma.jobPhoto.findFirst({
      where: {
        id: photoId,
        jobId,
        job: { technicianId, branchId },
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
