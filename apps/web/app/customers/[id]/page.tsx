import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Nav } from '../../../components/Nav';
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
    <main className="container">
      <Nav />
      <section className="card">
        <Link href="/customers" className="muted">
          กลับไปหน้าลูกค้า
        </Link>
        <h1>{customer.fullName}</h1>
        <p className="muted">ข้อมูลลูกค้าจากระบบจริง</p>
        <dl className="grid">
          <div>
            <dt className="muted">ชื่อ</dt>
            <dd style={{ margin: 0 }}>{customer.fullName}</dd>
          </div>
          <div>
            <dt className="muted">เบอร์โทร</dt>
            <dd style={{ margin: 0 }}>{customer.phone}</dd>
          </div>
          <div>
            <dt className="muted">หมายเหตุ</dt>
            <dd style={{ margin: 0 }}>{customer.notes?.trim() ? customer.notes : '-'}</dd>
          </div>
        </dl>
      </section>

      <section className="grid">
        {metrics.map((item) => (
          <div className="card" key={item.title}>
            <p className="muted">{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>ที่อยู่บริการ</h2>
        {customer.locations.length === 0 ? (
          <p className="muted">ลูกค้าคนนี้ยังไม่มีที่อยู่บริการ</p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: '18px' }}>
            {customer.locations.map((location) => (
              <li key={location.id} style={{ marginBottom: '12px' }}>
                <strong>{location.label}</strong>
                <div>{location.addressLine1}</div>
                {location.addressLine2 ? <div>{location.addressLine2}</div> : null}
                <div className="muted">{formatServiceLocationArea(location)}</div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <CreateAirconUnitForm customerId={customer.id} serviceLocations={customer.locations} />

      <section className="card">
        <h2>เครื่องแอร์</h2>
        {customer.units.length === 0 ? (
          <p className="muted">ลูกค้าคนนี้ยังไม่มีเครื่องแอร์ในระบบ</p>
        ) : (
          <ul style={{ margin: 0, paddingLeft: '18px' }}>
            {customer.units.map((unit) => (
              <li key={unit.id} style={{ marginBottom: '12px' }}>
                <strong>{[unit.brand, unit.model].filter(Boolean).join(' ') || 'ยังไม่ระบุรุ่น'}</strong>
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

      <section className="card">
        <h2>งานของลูกค้า</h2>
        {customer.jobs.length === 0 ? (
          <p className="muted">ลูกค้าคนนี้ยังไม่มีงานในระบบ</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>สถานะ</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>ประเภทงาน</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>เวลานัด</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>ที่อยู่บริการ</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>ช่าง</th>
              </tr>
            </thead>
            <tbody>
              {customer.jobs.map((job) => (
                <tr key={job.id}>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>{job.status}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>
                    <Link href={`/jobs/${job.id}`} style={{ textDecoration: 'underline' }}>
                      {job.serviceType}
                    </Link>
                  </td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>{formatDate(job.scheduledStart)}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>
                    {job.serviceLocation.label}
                  </td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>
                    {job.technician?.fullName ?? 'ยังไม่ระบุช่าง'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
