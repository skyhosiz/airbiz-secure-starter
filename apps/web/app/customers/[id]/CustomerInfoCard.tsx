// RTE: Renders the customer identity summary on the customer detail route.
// Boundary: presentation-only; receives already-loaded customer data and must not fetch or mutate.
import type { CustomerDetail } from './customer-detail.types';

type CustomerInfoCardProps = {
  customer: Pick<CustomerDetail, 'fullName' | 'phone' | 'notes'>;
};

export function CustomerInfoCard({ customer }: CustomerInfoCardProps) {
  return (
    <section className="card customer-info-card customer-detail-info-card">
      <dl className="customer-info-grid customer-detail-info-grid">
        <div className="customer-info-item customer-detail-info-item">
          <dt className="muted">เธเธทเนเธญ</dt>
          <dd className="customer-info-value customer-detail-info-value">{customer.fullName}</dd>
        </div>
        <div className="customer-info-item customer-detail-info-item">
          <dt className="muted">เน€เธเธญเธฃเนเนเธ—เธฃ</dt>
          <dd className="customer-info-value customer-detail-info-value">{customer.phone}</dd>
        </div>
        <div className="customer-info-item customer-detail-info-item">
          <dt className="muted">เธซเธกเธฒเธขเน€เธซเธ•เธธ</dt>
          <dd className="customer-info-value customer-detail-info-value">{customer.notes?.trim() ? customer.notes : '-'}</dd>
        </div>
      </dl>
    </section>
  );
}
