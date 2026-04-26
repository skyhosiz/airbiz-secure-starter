import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '../../../components/AppShell';
import { SummaryCards } from '../../../components/SummaryCards';
import { CreateAirconUnitForm } from './CreateAirconUnitForm';
import { EditAirconUnitForm } from './EditAirconUnitForm';

type CustomerDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type ServiceLocation = {
  id: string;
  label: string;
  addressLine1: string;
  addressLine2: string | null;
  district: string | null;
  province: string | null;
  postalCode: string | null;
};

type Job = {
  id: string;
  serviceType: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  status: string;
  serviceLocation: {
    label: string;
  };
  technician: {
    fullName: string;
  } | null;
};

type AirconUnit = {
  id: string;
  serviceLocationId: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  btu: number | null;
  notes: string | null;
  serviceLocation: {
    label: string;
  };
};

type CustomerDetail = {
  id: string;
  fullName: string;
  phone: string;
  notes: string | null;
  locations: ServiceLocation[];
  jobs: Job[];
  units: AirconUnit[];
};

const ACTIVE_JOB_STATUSES = ['EN_ROUTE', 'IN_PROGRESS'] as const;

async function getCustomerDetail(id: string): Promise<CustomerDetail | null> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/customers/${id}`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('โหลดข้อมูลลูกค้าไม่สำเร็จ');
  }

  return response.json();
}

function formatServiceLocationArea(location: ServiceLocation) {
  return [location.district, location.province, location.postalCode].filter(Boolean).join(' ') || '-';
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Bangkok',
  }).format(new Date(value));
}

function getStatusBadgeClass(status: string) {
  return `status-badge status-badge--${status.toLowerCase().replace(/_/g, '-')}`;
}

function buildCustomerMetrics(customer: CustomerDetail) {
  const activeJobCount = customer.jobs.filter((job) => ACTIVE_JOB_STATUSES.includes(job.status as (typeof ACTIVE_JOB_STATUSES)[number])).length;
  const unassignedJobCount = customer.jobs.filter((job) => !job.technician).length;

  return [
    { title: 'ที่อยู่บริการ', value: customer.locations.length },
    { title: 'เครื่องแอร์', value: customer.units.length },
    { title: 'งานทั้งหมด', value: customer.jobs.length },
    { title: 'งานที่กำลังดำเนินการ', value: activeJobCount },
    { title: 'งานยังไม่ระบุช่าง', value: unassignedJobCount },
  ];
}

export default async function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  const { id } = await params;
  const customer = await getCustomerDetail(id);

  if (!customer) {
    notFound();
  }

  const metrics = buildCustomerMetrics(customer);

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">CRM</p>
          <h1>{customer.fullName}</h1>
          <p className="page-header__subtitle">ข้อมูลลูกค้าจากระบบจริง</p>
        </div>
        <div className="page-header__actions">
          <Link href="/customers" className="muted">
            กลับไปหน้าลูกค้า
          </Link>
        </div>
      </section>

      <section className="card customer-info-card customer-detail-info-card">
        <dl className="customer-info-grid customer-detail-info-grid">
          <div className="customer-info-item customer-detail-info-item">
            <dt className="muted">ชื่อ</dt>
            <dd className="customer-info-value customer-detail-info-value">{customer.fullName}</dd>
          </div>
          <div className="customer-info-item customer-detail-info-item">
            <dt className="muted">เบอร์โทร</dt>
            <dd className="customer-info-value customer-detail-info-value">{customer.phone}</dd>
          </div>
          <div className="customer-info-item customer-detail-info-item">
            <dt className="muted">หมายเหตุ</dt>
            <dd className="customer-info-value customer-detail-info-value">{customer.notes?.trim() ? customer.notes : '-'}</dd>
          </div>
        </dl>
      </section>

      <SummaryCards items={metrics} />

      <section className="card customer-detail-section">
        <h2>ที่อยู่บริการ</h2>
        {customer.locations.length === 0 ? (
          <p className="muted">ลูกค้าคนนี้ยังไม่มีที่อยู่บริการ</p>
        ) : (
          <ul className="relationship-list customer-detail-relationship-list">
            {customer.locations.map((location) => (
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

      <CreateAirconUnitForm customerId={customer.id} serviceLocations={customer.locations} />

      <section className="card customer-detail-section">
        <h2>เครื่องแอร์</h2>
        {customer.units.length === 0 ? (
          <p className="muted">ลูกค้าคนนี้ยังไม่มีเครื่องแอร์ในระบบ</p>
        ) : (
          <ul className="relationship-list customer-detail-relationship-list">
            {customer.units.map((unit) => (
              <li key={unit.id} className="relationship-list__item customer-detail-relationship-item customer-detail-relationship-item--unit">
                <strong className="relationship-list__title customer-detail-relationship-title">
                  {[unit.brand, unit.model].filter(Boolean).join(' ') || 'ยังไม่ระบุรุ่น'}
                </strong>
                <div className="muted">ที่อยู่บริการ: {unit.serviceLocation.label}</div>
                {unit.serialNumber ? <div>Serial: {unit.serialNumber}</div> : null}
                {unit.btu ? <div>BTU: {unit.btu}</div> : null}
                {unit.notes ? <div className="muted">{unit.notes}</div> : null}
                <EditAirconUnitForm customerId={customer.id} unit={unit} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card customer-detail-section">
        <h2>งานของลูกค้า</h2>
        {customer.jobs.length === 0 ? (
          <p className="muted">ลูกค้าคนนี้ยังไม่มีงานในระบบ</p>
        ) : (
          <div className="jobs-table-card customer-detail-jobs-table-card">
            <table className="jobs-table customer-detail-jobs-table">
              <thead>
                <tr>
                  <th className="jobs-table__header">สถานะ</th>
                  <th className="jobs-table__header">ประเภทงาน</th>
                  <th className="jobs-table__header">เวลานัด</th>
                  <th className="jobs-table__header">ที่อยู่บริการ</th>
                  <th className="jobs-table__header">ช่าง</th>
                </tr>
              </thead>
              <tbody>
                {customer.jobs.map((job) => (
                  <tr key={job.id} className="customer-detail-jobs-table__row">
                    <td className="jobs-table__cell customer-detail-jobs-table__status">
                      <span className={getStatusBadgeClass(job.status)}>{job.status}</span>
                    </td>
                    <td className="jobs-table__cell customer-detail-jobs-table__service">
                      <Link href={`/jobs/${job.id}`} className="customer-detail-jobs-table__link">
                        {job.serviceType}
                      </Link>
                    </td>
                    <td className="jobs-table__cell customer-detail-jobs-table__schedule">{formatDate(job.scheduledStart)}</td>
                    <td className="jobs-table__cell customer-detail-jobs-table__location">
                      {job.serviceLocation.label}
                    </td>
                    <td className="jobs-table__cell customer-detail-jobs-table__technician">
                      {job.technician?.fullName ?? 'ยังไม่ระบุช่าง'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppShell>
  );
}
