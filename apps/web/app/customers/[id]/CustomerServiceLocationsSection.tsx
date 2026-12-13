// RTE: Renders service locations for the customer detail route.
// Boundary: presentation-only; receives already-loaded locations and must not fetch or mutate.
import Link from 'next/link';
import { formatServiceLocationArea } from './customer-detail-formatters';
import type { ServiceLocation } from './customer-detail.types';
import { buildCustomerJobPrefillHref } from './customer-job-prefill-link';

type CustomerServiceLocationsSectionProps = {
  customerId: string;
  locations: ServiceLocation[];
};

export function CustomerServiceLocationsSection({ customerId, locations }: CustomerServiceLocationsSectionProps) {
  return (
    <section className="card customer-detail-section" data-testid="customer-service-locations">
      <h2>ที่อยู่บริการ</h2>
      {locations.length === 0 ? (
        <p className="muted">ลูกค้าคนนี้ยังไม่มีที่อยู่บริการ เพิ่มที่อยู่บริการก่อนสร้างงาน</p>
      ) : (
        <>
          <p className="muted">ใช้ที่อยู่บริการเหล่านี้เป็นจุดอ้างอิงเมื่อสร้างงานจากหน้า Jobs</p>
          <ul className="relationship-list customer-detail-relationship-list">
            {locations.map((location) => (
              <li key={location.id} className="relationship-list__item customer-detail-relationship-item">
                <strong className="relationship-list__title customer-detail-relationship-title">{location.label}</strong>
                <div>{location.addressLine1}</div>
                {location.addressLine2 ? <div>{location.addressLine2}</div> : null}
                <div className="muted">{formatServiceLocationArea(location)}</div>
                <Link href={buildCustomerJobPrefillHref({ customerId, serviceLocationId: location.id })} className="button button--secondary">
                  สร้างงานจากที่อยู่นี้
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
