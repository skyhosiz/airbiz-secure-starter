// RTE: Loads bounded customer options for customer-related client forms.
// Boundary: browser fetch helper only; must not expose full customer records.
import { getCustomersBrowserApiUrl } from './customers-api-url';

export type CustomerOption = {
  id: string;
  fullName: string;
  phoneLast4: string;
};

export type CustomerOptionsResponse = {
  limit: number;
  customers: CustomerOption[];
};

export async function searchCustomerOptions(query: string): Promise<CustomerOptionsResponse> {
  const params = new URLSearchParams();
  const trimmedQuery = query.trim();
  if (trimmedQuery) {
    params.set('query', trimmedQuery);
  }

  const response = await fetch(`${getCustomersBrowserApiUrl()}/customers/options?${params}`, {
    cache: 'no-store',
    credentials: 'include',
  });

  const result = await response.json();

  if (!response.ok) {
    const message = Array.isArray(result.message) ? result.message.join(', ') : result.message;
    throw new Error(message || 'ค้นหาลูกค้าไม่สำเร็จ');
  }

  return result;
}
