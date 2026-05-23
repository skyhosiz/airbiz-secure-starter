// RTE: Defines the local-dev job photo upload rules shared by technician photo services.
// Boundary: constants and types only; must not access config, filesystem, Prisma, or request state.
import { BadRequestException } from '@nestjs/common';

export const PHOTO_TYPES = ['BEFORE', 'AFTER', 'ISSUE', 'OTHER'] as const;

export const PHOTO_MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const PHOTO_EXTENSION_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export const PHOTO_SIZE_LIMIT_BYTES = 5 * 1024 * 1024;

export type PhotoType = (typeof PHOTO_TYPES)[number];

export type UploadPhotoFile = {
  buffer?: Buffer;
  mimetype?: string;
  size?: number;
};

function isPng(buffer: Buffer) {
  return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
}

function isJpeg(buffer: Buffer) {
  return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
}

function isWebp(buffer: Buffer) {
  return (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  );
}

export function assertJobPhotoSignature(photo: UploadPhotoFile) {
  const buffer = photo.buffer;

  if (!buffer) {
    throw new BadRequestException('photo file is required');
  }

  const isValid =
    (photo.mimetype === 'image/png' && isPng(buffer)) ||
    (photo.mimetype === 'image/jpeg' && isJpeg(buffer)) ||
    (photo.mimetype === 'image/webp' && isWebp(buffer));

  if (!isValid) {
    throw new BadRequestException('photo file content does not match the declared image type');
  }
}
