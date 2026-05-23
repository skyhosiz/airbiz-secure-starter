// RTE: Loads bounded customer list summary data for the staff customers page.
// Boundary: server fetch helper only; does not load customer detail or full locations.
import { cookies } from 'next/headers';

export type CustomerListSummaryRow = {
  id: string;
  fullName: string;
  phoneLast4: string;
  locationCount: number;
  latestLocationLabel: string | null;
};

export type CustomerListSummary = {
  totalCustomers: number;
  serviceLocationCount: number;
  customersWithoutServiceLocation: number;
  rowLimit: number;
  customers: CustomerListSummaryRow[];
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

export async function getCustomerListSummary(): Promise<CustomerListSummary> {
  const response = await fetch(`${getApiUrl()}/customers/list-summary`, {
    cache: 'no-store',
    headers: {
      Cookie: await getCookieHeader(),
    },
  });

  if (!response.ok) {
    throw new Error('โหลดรายชื่อลูกค้าไม่สำเร็จ');
  }

  return response.json();
}
