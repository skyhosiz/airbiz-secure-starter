// RTE: Renders bounded customer search and selected customer controls for create-job.
// Boundary: customer option UI only; relation selects and submit controls live elsewhere.
'use client';

import { useSyncExternalStore } from 'react';
import type { CustomerSearchState, JobCustomerOption } from './create-job.types';

type CreateJobCustomerFieldProps = {
  selectedCustomerId: string;
  customers: JobCustomerOption[];
  customerSearch: CustomerSearchState;
  onQueryChange: (query: string) => void;
  onCustomerChange: (customerId: string) => void;
};

const subscribeToHydration = () => () => {};
const clientHydrated = () => true;
const serverHydrated = () => false;

export function CreateJobCustomerField({
  selectedCustomerId,
  customers,
  customerSearch,
  onQueryChange,
  onCustomerChange,
}: CreateJobCustomerFieldProps) {
  const isHydrated = useSyncExternalStore(subscribeToHydration, clientHydrated, serverHydrated);
  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId);
  const shouldShowResults = !selectedCustomerId && customers.length > 0;

  return (
    <div>
      <label htmlFor="jobCustomerSearch">ค้นหาลูกค้า</label>
      <input
        id="jobCustomerSearch"
        value={customerSearch.query}
        disabled={!isHydrated}
        onInput={(event) => {
          if (selectedCustomerId) onCustomerChange('');
          onQueryChange(event.currentTarget.value);
        }}
        placeholder="พิมพ์ชื่อลูกค้าหรือเบอร์โทร"
      />
      {customerSearch.isLoading ? <p className="muted">กำลังค้นหาลูกค้า...</p> : null}
      {customerSearch.error ? <p style={{ color: '#ffb4b4' }}>{customerSearch.error}</p> : null}
      {selectedCustomer ? <p className="muted">เลือกลูกค้าแล้ว: {selectedCustomer.fullName}</p> : null}
      {customerSearch.hasSearched && !customerSearch.isLoading && !customerSearch.error && customers.length === 0 ? (
        <p className="muted">ไม่พบลูกค้าที่ตรงกับคำค้น</p>
      ) : null}
      {shouldShowResults ? (
        <div className="jobs-customer-results" aria-label="ผลการค้นหาลูกค้า">
          {customers.map((customer) => (
            <button
              className="button button--secondary"
              key={customer.id}
              type="button"
              onClick={() => onCustomerChange(customer.id)}
            >
              {customer.fullName} ({customer.phone})
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
