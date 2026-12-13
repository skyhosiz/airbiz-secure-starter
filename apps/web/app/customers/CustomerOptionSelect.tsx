'use client';

// RTE: Provides bounded customer search/select UI for creating service locations.
// Boundary: customer option selection only; form submission remains in parent form.
import { useEffect, useState } from 'react';
import { searchCustomerOptions, type CustomerOption } from './customer-options.api';

type CustomerOptionSelectProps = {
  value: string;
  onChange: (customerId: string) => void;
};

export function CustomerOptionSelect({ value, onChange }: CustomerOptionSelectProps) {
  const [query, setQuery] = useState('');
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;

    searchCustomerOptions(query)
      .then((result) => {
        if (!isCurrent) return;
        setCustomers(result.customers);
      })
      .catch((caught) => {
        if (!isCurrent) return;
        setCustomers([]);
        setError(caught instanceof Error ? caught.message : 'ค้นหาลูกค้าไม่สำเร็จ');
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [query]);

  const hasSelectedCustomer = customers.some((customer) => customer.id === value);

  return (
    <>
      <div>
        <label htmlFor="serviceLocationCustomerSearch">ค้นหาลูกค้า</label>
        <input
          id="serviceLocationCustomerSearch"
          value={query}
          onChange={(event) => {
            onChange('');
            const nextQuery = event.target.value;
            if (nextQuery !== query) {
              setIsLoading(true);
              setError(null);
              setQuery(nextQuery);
            }
          }}
          placeholder="พิมพ์ชื่อลูกค้า หรือเบอร์โทร"
        />
      </div>
      <div>
        <label htmlFor="serviceLocationCustomerId">ลูกค้า</label>
        <select id="serviceLocationCustomerId" value={hasSelectedCustomer ? value : ''} onChange={(event) => onChange(event.target.value)}>
          <option value="">{isLoading ? 'กำลังค้นหา...' : 'เลือกลูกค้า'}</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.fullName} (ท้ายเบอร์ {customer.phoneLast4})
            </option>
          ))}
        </select>
        {error ? <p style={{ color: '#ffb4b4' }}>{error}</p> : null}
      </div>
    </>
  );
}
