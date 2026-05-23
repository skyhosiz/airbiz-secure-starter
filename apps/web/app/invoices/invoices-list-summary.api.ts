// RTE: Loads bounded invoice list summary data for the staff invoices page.
// Boundary: server fetch helper only; does not load invoice detail or payment history.
import { cookies } from 'next/headers';
import type { InvoicePayment, StaffInvoice } from './invoices.api';

export type StaffInvoiceListItem = Pick<StaffInvoice, 'id' | 'jobId' | 'invoiceNumber' | 'status' | 'total' | 'issuedAt'> & {
  job: {
    id: string;
    serviceType: string;
    customer: { fullName: string };
    serviceLocation: { label: string };
  };
  payments: Array<Pick<InvoicePayment, 'id' | 'invoiceId' | 'method' | 'status' | 'amount'>>;
};

export type InvoiceListSummary = {
  totalInvoices: number;
  rowLimit: number;
  invoices: StaffInvoiceListItem[];
};

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

function getApiUrl() {
  return process.env.API_URL ?? 'http://localhost:4000';
}

export async function getInvoiceListSummary(): Promise<InvoiceListSummary | null> {
  try {
    const response = await fetch(`${getApiUrl()}/invoices/list-summary`, {
      cache: 'no-store',
      headers: {
        Cookie: await getCookieHeader(),
      },
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}
