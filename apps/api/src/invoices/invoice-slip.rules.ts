// RTE: Defines local-dev invoice payment slip upload rules.
// Boundary: constants and types only; filesystem and Prisma work stay in InvoicesService.
import { BadRequestException } from '@nestjs/common';

export const INVOICE_SLIP_MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const INVOICE_SLIP_EXTENSION_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export const INVOICE_SLIP_SIZE_LIMIT_BYTES = 5 * 1024 * 1024;

export type UploadInvoiceSlipFile = {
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

export function assertInvoiceSlipSignature(file: UploadInvoiceSlipFile) {
  const buffer = file.buffer;

  if (!buffer) {
    throw new BadRequestException('payment slip image is required');
  }

  const isValid =
    (file.mimetype === 'image/png' && isPng(buffer)) ||
    (file.mimetype === 'image/jpeg' && isJpeg(buffer)) ||
    (file.mimetype === 'image/webp' && isWebp(buffer));

  if (!isValid) {
    throw new BadRequestException('payment slip image content does not match the declared image type');
  }
}
