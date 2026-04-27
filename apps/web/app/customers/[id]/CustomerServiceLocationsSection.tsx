// RTE: Renders service locations for the customer detail route.
// Boundary: presentation-only; receives already-loaded locations and must not fetch or mutate.
import { formatServiceLocationArea } from './customer-detail-formatters';
import type { ServiceLocation } from './customer-detail.types';

type CustomerServiceLocationsSectionProps = {
  locations: ServiceLocation[];
};

export function CustomerServiceLocationsSection({ locations }: CustomerServiceLocationsSectionProps) {
  return (
    <section className="card customer-detail-section">
      <h2>เธ—เธตเนเธญเธขเธนเนเธเธฃเธดเธเธฒเธฃ</h2>
      {locations.length === 0 ? (
        <p className="muted">เธฅเธนเธเธเนเธฒเธเธเธเธตเนเธขเธฑเธเนเธกเนเธกเธตเธ—เธตเนเธญเธขเธนเนเธเธฃเธดเธเธฒเธฃ</p>
      ) : (
        <ul className="relationship-list customer-detail-relationship-list">
          {locations.map((location) => (
            <li key={location.id} className="relationship-list__item customer-detail-relationship-item">
              <strong className="relationship-list__title customer-detail-relationship-title">{location.label}</strong>
              <div>{location.addressLine1}</div>
              {location.addressLine2 ? <div>{location.addressLine2}</div> : null}
              <div className="muted">{formatServiceLocationArea(location)}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
