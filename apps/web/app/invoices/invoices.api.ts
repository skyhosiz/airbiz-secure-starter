// RTE: Loads branch-scoped invoices for staff billing pages through the existing API.
// Boundary: server fetch helpers only; must not render JSX, own client state, or send client-selected branch scope.
import { cookies } from 'next/headers';

export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
export type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
export type PaymentMethod = 'CASH' | 'TRANSFER' | 'PROMPTPAY' | 'CARD';
export type PaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

export type InvoicePayment = {
  id: string;
  invoiceId: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: string;
  reference: string | null;
  slipObjectKey: string | null;
  submittedAt: string | null;
  paidAt: string;
  verifiedAt: string | null;
  verifiedById: string | null;
  rejectionReason: string | null;
  createdAt: string;
};

export type StaffPaymentIntent = {
  reference: string;
  expectedAmount: string;
  currency: string;
  status: PaymentIntentStatus;
  expiresAt: string;
};

export type StaffInvoice = {
  id: string;
  jobId: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  subtotal: string;
  taxAmount: string;
  total: string;
  issuedAt: string | null;
  dueAt: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  job: {
    id: string;
    branchId: string;
    serviceType: string;
    customer: {
      id: string;
      fullName: string;
    };
    serviceLocation: {
      id: string;
      label: string;
    };
  };
  payments: InvoicePayment[];
  paymentIntents: StaffPaymentIntent[];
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

export async function getInvoices(): Promise<StaffInvoice[] | null> {
  try {
    const response = await fetch(`${getApiUrl()}/invoices`, {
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

export async function getInvoice(id: string): Promise<StaffInvoice | null | 'unavailable'> {
  try {
    const response = await fetch(`${getApiUrl()}/invoices/${id}`, {
      cache: 'no-store',
      headers: {
        Cookie: await getCookieHeader(),
      },
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      return 'unavailable';
    }

    return response.json();
  } catch {
    return 'unavailable';
  }
}
