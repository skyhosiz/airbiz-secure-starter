// RTE: Renders customer aircon units and their edit forms on the customer detail route.
// Boundary: presentation plus existing child form mounting only; must not fetch data directly.
import Link from 'next/link';
import { EditAirconUnitForm } from './EditAirconUnitForm';
import type { AirconUnit } from './customer-detail.types';
import { buildCustomerJobPrefillHref } from './customer-job-prefill-link';

type CustomerAirconUnitsSectionProps = {
  customerId: string;
  units: AirconUnit[];
};

export function CustomerAirconUnitsSection({ customerId, units }: CustomerAirconUnitsSectionProps) {
  return (
    <section className="card customer-detail-section">
      <h2>เครื่องแอร์</h2>
      {units.length === 0 ? (
        <p className="muted">ลูกค้าคนนี้ยังไม่มีเครื่องแอร์ในระบบ</p>
      ) : (
        <ul className="relationship-list customer-detail-relationship-list">
          {units.map((unit) => (
            <li key={unit.id} className="relationship-list__item customer-detail-relationship-item customer-detail-relationship-item--unit">
              <strong className="relationship-list__title customer-detail-relationship-title">
                {[unit.brand, unit.model].filter(Boolean).join(' ') || 'ยังไม่ระบุรุ่น'}
              </strong>
              <div className="muted">ที่อยู่บริการ: {unit.serviceLocation.label}</div>
              {unit.serialNumber ? <div>Serial: {unit.serialNumber}</div> : null}
              {unit.btu ? <div>BTU: {unit.btu}</div> : null}
              {unit.notes ? <div className="muted">{unit.notes}</div> : null}
              <Link
                href={buildCustomerJobPrefillHref({
                  customerId,
                  serviceLocationId: unit.serviceLocationId,
                  airconUnitId: unit.id,
                })}
                className="button button--secondary"
              >
                สร้างงานจากเครื่องนี้
              </Link>
              <EditAirconUnitForm customerId={customerId} unit={unit} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
