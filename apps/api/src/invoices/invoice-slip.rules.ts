// RTE: Defines local-dev invoice payment slip upload rules.
// Boundary: constants and types only; filesystem and Prisma work stay in InvoicesService.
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
