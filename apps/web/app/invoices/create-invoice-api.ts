'use client';

// RTE: Client-side helper for creating a branch-scoped invoice through the existing API.
// Boundary: sends invoice fields only; does not send branch scope or implement billing integrations.
export type CreateInvoiceInput = {
  jobId: string;
  subtotal: number;
  taxAmount: number;
  dueAt?: string;
};

export type CreatedInvoice = {
  id: string;
  invoiceNumber: string;
  status: string;
  total: string;
};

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

export async function createInvoice(input: CreateInvoiceInput): Promise<CreatedInvoice> {
  const apiUrl = getApiUrl();
  const body: CreateInvoiceInput = {
    jobId: input.jobId,
    subtotal: input.subtotal,
    taxAmount: input.taxAmount,
  };

  if (input.dueAt) {
    body.dueAt = input.dueAt;
  }

  const response = await fetch(`${apiUrl}/invoices`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json();

  if (!response.ok) {
    const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;

    if (response.status === 409) {
      throw new Error(responseMessage || 'Invoice already exists for this job.');
    }

    throw new Error(responseMessage || 'Invoice could not be created.');
  }

  return result as CreatedInvoice;
}
