// RTE: Loads server-side customer detail data for the customer detail route.
// Boundary: server fetch helper only; must not render JSX or use browser-only APIs.
import type { CustomerDetail } from './customer-detail.types';

export async function getCustomerDetail(id: string): Promise<CustomerDetail | null> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/customers/${id}`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('เนเธซเธฅเธ”เธเนเธญเธกเธนเธฅเธฅเธนเธเธเนเธฒเนเธกเนเธชเธณเน€เธฃเนเธ');
  }

  return response.json();
}
