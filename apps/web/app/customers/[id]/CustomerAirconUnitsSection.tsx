// RTE: Renders customer aircon units and their edit forms on the customer detail route.
// Boundary: presentation plus existing child form mounting only; must not fetch data directly.
import { EditAirconUnitForm } from './EditAirconUnitForm';
import type { AirconUnit } from './customer-detail.types';

type CustomerAirconUnitsSectionProps = {
  customerId: string;
  units: AirconUnit[];
};

export function CustomerAirconUnitsSection({ customerId, units }: CustomerAirconUnitsSectionProps) {
  return (
    <section className="card customer-detail-section">
      <h2>เน€เธเธฃเธทเนเธญเธเนเธญเธฃเน</h2>
      {units.length === 0 ? (
        <p className="muted">เธฅเธนเธเธเนเธฒเธเธเธเธตเนเธขเธฑเธเนเธกเนเธกเธตเน€เธเธฃเธทเนเธญเธเนเธญเธฃเนเนเธเธฃเธฐเธเธ</p>
      ) : (
        <ul className="relationship-list customer-detail-relationship-list">
          {units.map((unit) => (
            <li key={unit.id} className="relationship-list__item customer-detail-relationship-item customer-detail-relationship-item--unit">
              <strong className="relationship-list__title customer-detail-relationship-title">
                {[unit.brand, unit.model].filter(Boolean).join(' ') || 'เธขเธฑเธเนเธกเนเธฃเธฐเธเธธเธฃเธธเนเธ'}
              </strong>
              <div className="muted">เธ—เธตเนเธญเธขเธนเนเธเธฃเธดเธเธฒเธฃ: {unit.serviceLocation.label}</div>
              {unit.serialNumber ? <div>Serial: {unit.serialNumber}</div> : null}
              {unit.btu ? <div>BTU: {unit.btu}</div> : null}
              {unit.notes ? <div className="muted">{unit.notes}</div> : null}
              <EditAirconUnitForm customerId={customerId} unit={unit} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
