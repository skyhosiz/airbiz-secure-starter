// RTE: Loads customer-safe public invoice payment data for the public payment page.
// Boundary: public token read only; does not send staff cookies, mutate payments, or expose staff invoice data.
export type PublicPaymentStatus = 'AWAITING_PAYMENT' | 'PENDING_VERIFICATION' | 'PAID' | 'CLOSED';

export type PublicPaymentInvoice = {
  invoiceNumber: string;
  total: string;
  dueAt: string | null;
  paymentStatus: PublicPaymentStatus;
  paymentIntent: {
    reference: string;
    expectedAmount: string;
    currency: string;
    expiresAt: string;
    status?: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  } | null;
  paymentInstructions: {
    invoiceNumber: string;
    total: string;
    dueAt: string | null;
  };
  customer: {
    fullName: string;
  };
  service: {
    type: string;
    locationLabel: string;
  };
  business: {
    name: string;
  };
};

function getApiUrl() {
  return process.env.API_URL ?? process.env.PLAYWRIGHT_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:4000';
}

export async function getPublicPaymentInvoice(token: string): Promise<PublicPaymentInvoice | null | 'unavailable'> {
  const normalizedToken = token.trim();

  if (!normalizedToken) {
    return null;
  }

  try {
    const response = await fetch(`${getApiUrl()}/public/invoices/${encodeURIComponent(normalizedToken)}`, {
      cache: 'no-store',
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
