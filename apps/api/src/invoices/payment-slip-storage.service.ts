// RTE: Handles local-dev payment slip file validation and storage.
// Boundary: filesystem only; branch-scoped payment authorization stays in InvoicesService.
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, normalize, resolve, sep } from 'node:path';
import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  INVOICE_SLIP_EXTENSION_TO_MIME,
  INVOICE_SLIP_MIME_TO_EXTENSION,
  INVOICE_SLIP_SIZE_LIMIT_BYTES,
  UploadInvoiceSlipFile,
  assertInvoiceSlipSignature,
} from './invoice-slip.rules';

@Injectable()
export class PaymentSlipStorageService {
  constructor(private readonly config: ConfigService) {}

  async writeSlipFile(invoiceId: string, slip?: UploadInvoiceSlipFile) {
    if (!slip?.buffer || !slip.mimetype || typeof slip.size !== 'number') {
      throw new BadRequestException('payment slip image is required');
    }

    if (slip.size <= 0) {
      throw new BadRequestException('payment slip image is empty');
    }

    if (slip.size > INVOICE_SLIP_SIZE_LIMIT_BYTES) {
      throw new BadRequestException('payment slip image must be 5 MB or smaller');
    }

    const extension = INVOICE_SLIP_MIME_TO_EXTENSION[slip.mimetype];

    if (!extension) {
      throw new BadRequestException('payment slip image must be image/jpeg, image/png, or image/webp');
    }

    assertInvoiceSlipSignature(slip);

    const uploadRoot = this.getUploadRoot('upload');
    const paymentId = randomUUID();
    const randomSuffix = randomBytes(8).toString('hex');
    const objectKey = `payment-slips/${randomBytes(12).toString('hex')}/${paymentId}-${randomSuffix}.${extension}`;
    const targetPath = this.resolveObjectKeyPath(uploadRoot, objectKey, 'invalid payment slip upload path');

    await mkdir(dirname(targetPath), { recursive: true });
    await writeFile(targetPath, slip.buffer, { flag: 'wx' });

    return { objectKey, targetPath };
  }

  async removeWrittenSlipFile(targetPath: string) {
    await rm(targetPath, { force: true }).catch(() => undefined);
  }

  async getStoredSlipFile(objectKey: string) {
    const uploadRoot = this.getUploadRoot('view');
    const filePath = this.resolveObjectKeyPath(uploadRoot, objectKey, 'invalid payment slip path');
    const contentType = INVOICE_SLIP_EXTENSION_TO_MIME[extname(objectKey).toLowerCase()];

    if (!contentType) {
      throw new InternalServerErrorException('unsupported stored payment slip type');
    }

    try {
      const fileStat = await stat(filePath);

      if (!fileStat.isFile()) {
        throw new NotFoundException('payment slip file does not exist');
      }
    } catch (caught) {
      if (caught instanceof NotFoundException) {
        throw caught;
      }

      throw new NotFoundException('payment slip file does not exist');
    }

    return { filePath, contentType };
  }

  private getUploadRoot(action: 'upload' | 'view') {
    const uploadLocalDir = this.config.get<string>('UPLOAD_LOCAL_DIR')?.trim();

    if (!uploadLocalDir) {
      throw new InternalServerErrorException(`UPLOAD_LOCAL_DIR is required for dev payment slip ${action}`);
    }

    return resolve(uploadLocalDir);
  }

  private resolveObjectKeyPath(uploadRoot: string, objectKey: string, errorMessage: string) {
    const relativePath = normalize(objectKey);
    const targetPath = resolve(uploadRoot, relativePath);

    if (targetPath !== uploadRoot && !targetPath.startsWith(`${uploadRoot}${sep}`)) {
      throw new InternalServerErrorException(errorMessage);
    }

    return targetPath;
  }
}
