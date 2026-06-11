// RTE: Explains the next safe staff action for customer detail operational flow.
// Boundary: display-only; must not create locations, jobs, prefill forms, or mutate customer data.
import Link from 'next/link';
import type { CustomerJob, ServiceLocation } from './customer-detail.types';
import { buildCustomerJobPrefillHref } from './customer-job-prefill-link';

type CustomerOperationalNextActionProps = {
  customerId: string;
  locations: ServiceLocation[];
  jobs: CustomerJob[];
};

export function CustomerOperationalNextAction({ customerId, locations, jobs }: CustomerOperationalNextActionProps) {
  const hasServiceLocation = locations.length > 0;
  const hasJob = jobs.length > 0;
  const firstLocation = locations[0];

  if (!hasServiceLocation) {
    return (
      <section className="card customer-detail-section" data-testid="customer-operational-next-action">
        <h2>ขั้นตอนถัดไปของลูกค้านี้</h2>
        <p className="muted">เพิ่มที่อยู่บริการก่อนสร้างงาน เพื่อให้ทีมระบุสถานที่หน้างานได้ชัดเจน</p>
      </section>
    );
  }

  if (!hasJob) {
    return (
      <section className="card customer-detail-section" data-testid="customer-operational-next-action">
        <h2>ขั้นตอนถัดไปของลูกค้านี้</h2>
        <p className="muted">มีที่อยู่บริการแล้ว สร้างงานได้จากหน้า Jobs โดยเลือกลูกค้าและที่อยู่บริการนี้</p>
        <Link href={buildCustomerJobPrefillHref({ customerId, serviceLocationId: firstLocation?.id })} className="button">
          สร้างงานจากลูกค้านี้
        </Link>
      </section>
    );
  }

  return (
    <section className="card customer-detail-section" data-testid="customer-operational-next-action">
      <h2>ขั้นตอนถัดไปของลูกค้านี้</h2>
      <p className="muted">ตรวจงานเดิมด้านล่าง และเปิดรายละเอียดงานเพื่อ dispatch หรือตรวจทานสถานะงาน</p>
    </section>
  );
}
