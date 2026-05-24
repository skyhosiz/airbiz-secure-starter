// RTE: Loads server-side customer detail data for the customer detail route.
// Boundary: server fetch helper only; must not render JSX or use browser-only APIs.
import { cookies } from 'next/headers';
import type { CustomerDetailSummary } from './customer-detail.types';

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

export async function getCustomerDetail(id: string): Promise<CustomerDetailSummary | null> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/customers/${id}/detail-summary`, {
    cache: 'no-store',
    headers: {
      Cookie: await getCookieHeader(),
    },
  });

  if (!response.ok) {
    throw new Error('โหลดข้อมูลลูกค้าไม่สำเร็จ');
  }

  return response.json();
}
