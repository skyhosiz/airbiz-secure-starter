import type { PublicPaymentLinkGenerateResponse, PublicPaymentLinkMetadata } from './types';

function getApiUrl() {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (configuredApiUrl) {
    if (typeof window !== 'undefined') {
      try {
        const parsedApiUrl = new URL(configuredApiUrl);
        const browserHost = window.location.hostname;
        const apiHost = parsedApiUrl.hostname;
        const localhostMismatch =
          (apiHost === 'localhost' && browserHost === '127.0.0.1') ||
          (apiHost === '127.0.0.1' && browserHost === 'localhost');

        if (localhostMismatch) {
          parsedApiUrl.hostname = browserHost;
          return parsedApiUrl.toString().replace(/\/$/, '');
        }
      } catch {
        // Keep configured URL when parsing fails.
      }
    }

    return configuredApiUrl;
  }

  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }

  return 'http://localhost:4000';
}

function buildFreshPaymentUrl(response: PublicPaymentLinkGenerateResponse) {
  if (response.publicUrl) {
    return response.publicUrl;
  }

  if (typeof window !== 'undefined') {
    return `${window.location.origin}${response.publicPath}`;
  }

  return response.publicPath;
}

async function readJsonResponse<T>(response: Response, fallbackMessage: string) {
  const result = (await response.json().catch(() => null)) as T | { message?: string | string[] } | null;

  if (!response.ok) {
    const responseMessage =
      result && typeof result === 'object' && 'message' in result
        ? Array.isArray(result.message)
          ? result.message.join(', ')
          : result.message
        : null;
    throw new Error(responseMessage || fallbackMessage);
  }

  return result as T;
}

export async function fetchLinkMetadata(invoiceId: string) {
  const response = await fetch(`${getApiUrl()}/invoices/${invoiceId}/public-payment-link`, {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });
  return readJsonResponse<PublicPaymentLinkMetadata>(response, 'โหลดสถานะลิงก์ไม่สำเร็จ');
}

export async function generateLink(invoiceId: string) {
  const response = await fetch(`${getApiUrl()}/invoices/${invoiceId}/public-payment-link`, {
    method: 'POST',
    credentials: 'include',
  });
  return buildFreshPaymentUrl(await readJsonResponse<PublicPaymentLinkGenerateResponse>(response, 'สร้างลิงก์ชำระเงินไม่สำเร็จ'));
}

export async function revokeLink(invoiceId: string) {
  const response = await fetch(`${getApiUrl()}/invoices/${invoiceId}/public-payment-link/revoke`, {
    method: 'PATCH',
    credentials: 'include',
  });
  await readJsonResponse<Record<string, unknown>>(response, 'ยกเลิกลิงก์ไม่สำเร็จ');
}
