// RTE: Defines the local-dev job photo upload rules shared by technician photo services.
// Boundary: constants and types only; must not access config, filesystem, Prisma, or request state.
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
