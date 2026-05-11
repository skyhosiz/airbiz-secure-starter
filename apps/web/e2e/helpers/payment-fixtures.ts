// RTE: Shared payment E2E helpers for slip bytes and tokenized payment-link requests.
// Boundary: test helper only; does not create app data, bypass auth, log tokens, or alter production behavior.
import { expect, type APIRequestContext } from '@playwright/test';

export const ONE_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);

export const MINIMAL_JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
export const MINIMAL_WEBP = Buffer.from('RIFF\x04\x00\x00\x00WEBPVP8 ', 'binary');

export type PublicPaymentLinkResponse = {
  token: string;
  publicPath?: string;
  publicUrl?: string | null;
  expiresAt?: string;
};

type GeneratePaymentLinkOptions = {
  requirePublicPath?: boolean;
};

type PublicSlipUploadOptions = {
  amount?: string;
  bodyBranchId?: string;
  buffer?: Buffer<ArrayBufferLike>;
  fileName?: string;
  method?: 'PROMPTPAY' | 'TRANSFER';
  mimeType?: string;
  omitSlip?: boolean;
  paidAt?: string;
  queryBranchId?: string;
  reference?: string;
};

export async function generatePaymentLink(
  request: APIRequestContext,
  apiURL: string,
  invoiceId: string,
  options?: GeneratePaymentLinkOptions,
) {
  const response = await request.post(`${apiURL}/invoices/${invoiceId}/public-payment-link`);
  expect(response.status()).toBe(201);
  const body = (await response.json()) as PublicPaymentLinkResponse;
  expect(body.token).toBeTruthy();

  if (options?.requirePublicPath) {
    expect(body.publicPath).toBe(`/pay/${body.token}`);
  }

  return body;
}

export function publicPathFromPaymentLink(linkValue: string) {
  if (linkValue.startsWith('/')) {
    return linkValue;
  }

  return new URL(linkValue).pathname;
}

export function slipFile(name: string, mimeType = 'image/png', buffer?: Buffer<ArrayBufferLike>) {
  return { name, mimeType, buffer: buffer ?? ONE_PIXEL_PNG };
}

export async function uploadPublicPaymentSlip(
  request: APIRequestContext,
  apiURL: string,
  token: string,
  options?: PublicSlipUploadOptions,
) {
  const multipart: Record<string, string | { name: string; mimeType: string; buffer: Buffer<ArrayBufferLike> }> = {
    amount: options?.amount ?? '1070',
    method: options?.method ?? 'PROMPTPAY',
  };

  if (options?.reference) {
    multipart.reference = options.reference;
  }

  if (options?.paidAt) {
    multipart.paidAt = options.paidAt;
  }

  if (options?.bodyBranchId) {
    multipart.branchId = options.bodyBranchId;
  }

  if (!options?.omitSlip) {
    const mimeType = options?.mimeType ?? 'image/png';
    multipart.slip = slipFile(options?.fileName ?? `public-invoice-slip-${Date.now()}.${mimeType === 'text/plain' ? 'txt' : 'png'}`, mimeType, options?.buffer);
  }

  const query = options?.queryBranchId ? `?branchId=${encodeURIComponent(options.queryBranchId)}` : '';

  return request.post(`${apiURL}/public/invoices/${token}/payment-slips/upload${query}`, {
    multipart,
  });
}
