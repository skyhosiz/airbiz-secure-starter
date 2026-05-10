import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { Nav } from '../../../components/Nav';
import { getCurrentAuthIdentity } from '../../auth/session';
import { CreateInvoiceFromJobForm } from '../../invoices/CreateInvoiceFromJobForm';
import { getInvoiceStatusBadgeClass } from '../../invoices/invoice-status';
import { getInvoices, type StaffInvoice } from '../../invoices/invoices.api';
import { formatAirconUnit, formatDate } from '../../shared/job-formatters';

type JobDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type JobDetail = {
  id: string;
  status: string;
  serviceType: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  technicianNotes: string | null;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
  airconUnit: {
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    btu: number | null;
  } | null;
  technician: {
    fullName: string;
  } | null;
  _count: {
    photos: number;
  };
};

const JOB_DETAIL_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN', 'DISPATCHER']);
const INVOICE_CREATE_ROLES = new Set(['OWNER', 'ADMIN']);

function canAccessJobDetail(role: string) {
  return JOB_DETAIL_ALLOWED_ROLES.has(role);
}

function canCreateInvoiceFromJob(role: string) {
  return INVOICE_CREATE_ROLES.has(role);
}

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

async function getJobDetail(id: string): Promise<JobDetail | null | 'unavailable'> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  try {
    const response = await fetch(`${apiUrl}/jobs/${id}`, {
      cache: 'no-store',
      headers: {
        Cookie: await getCookieHeader(),
      },
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      return 'unavailable';
    }

    return response.json();
  } catch {
    return 'unavailable';
  }
}

async function getInvoiceForJob(jobId: string): Promise<StaffInvoice | null | 'unavailable'> {
  const invoices = await getInvoices();

  if (!invoices) {
    return 'unavailable';
  }

  return invoices.find((invoice) => invoice.jobId === jobId) ?? null;
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect(`/login?redirectTo=/jobs/${id}`);
  }

  if (!canAccessJobDetail(identity.role)) {
    return (
      <main className="container">
        <Nav />
        <section className="card">
          <Link href="/jobs" className="muted">
            เธเธฅเธฑเธเนเธเธซเธเนเธฒเธเธฒเธ
          </Link>
          <h1>Access denied</h1>
          <p className="muted">This account cannot view dispatcher job details.</p>
        </section>
      </main>
    );
  }

  const job = await getJobDetail(id);

  if (!job) {
    notFound();
  }

  if (job === 'unavailable') {
    return (
      <main className="container">
        <Nav />
        <section className="card">
          <Link href="/jobs" className="muted">
            กลับไปหน้างาน
          </Link>
          <h1>ข้อมูลงานนี้ใช้งานไม่ได้ชั่วคราว</h1>
          <p className="muted">หน้าตอนนี้ยังแสดงรายละเอียดงานไม่ได้ โปรดลองใหม่อีกครั้งเมื่อข้อมูลพร้อม</p>
        </section>
      </main>
    );
  }

  const hasTechnicianNotes = Boolean(job.technicianNotes?.trim());
  const photoCount = job._count.photos;
  const canCreateInvoice = canCreateInvoiceFromJob(identity.role);
  const jobInvoice = canCreateInvoice ? await getInvoiceForJob(id) : null;

  return (
    <main className="container">
      <Nav />
      <section className="card">
        <Link href="/jobs" className="muted">
          กลับไปหน้างาน
        </Link>
        <h1>รายละเอียดงาน</h1>
        <p className="muted">ข้อมูลงานจากระบบจริง</p>
        <dl className="grid">
          <div>
            <dt className="muted">สถานะ</dt>
            <dd style={{ margin: 0 }}>{job.status}</dd>
          </div>
          <div>
            <dt className="muted">ประเภทงาน</dt>
            <dd style={{ margin: 0 }}>{job.serviceType}</dd>
          </div>
          <div>
            <dt className="muted">เวลานัด</dt>
            <dd style={{ margin: 0 }}>{formatDate(job.scheduledStart)}</dd>
          </div>
          <div>
            <dt className="muted">ลูกค้า</dt>
            <dd style={{ margin: 0 }}>{job.customer.fullName}</dd>
          </div>
          <div>
            <dt className="muted">ที่อยู่บริการ</dt>
            <dd style={{ margin: 0 }}>{job.serviceLocation.label}</dd>
          </div>
          <div>
            <dt className="muted">เครื่องแอร์</dt>
            <dd style={{ margin: 0 }}>{formatAirconUnit(job.airconUnit)}</dd>
          </div>
          <div>
            <dt className="muted">ช่าง</dt>
            <dd style={{ margin: 0 }}>{job.technician?.fullName ?? 'ยังไม่ระบุช่าง'}</dd>
          </div>
        </dl>
      </section>

      <section className="card">
        <h2>Invoice</h2>
        {canCreateInvoice ? (
          jobInvoice === 'unavailable' ? (
            <p className="muted">Invoice status is temporarily unavailable. Try again after the API is available.</p>
          ) : jobInvoice ? (
            <>
              <p className="muted">This job already has an invoice.</p>
              <dl className="grid">
                <div>
                  <dt className="muted">Invoice</dt>
                  <dd style={{ margin: 0 }}>{jobInvoice.invoiceNumber}</dd>
                </div>
                <div>
                  <dt className="muted">Status</dt>
                  <dd style={{ margin: 0 }}>
                    <span className={getInvoiceStatusBadgeClass(jobInvoice.status)}>{jobInvoice.status}</span>
                  </dd>
                </div>
              </dl>
              <Link href={`/invoices/${jobInvoice.id}`} className="button" data-testid="view-invoice-link">
                View invoice
              </Link>
            </>
          ) : (
            <>
              <p className="muted">Create an invoice for this service job. Branch scope is enforced by the API.</p>
              <CreateInvoiceFromJobForm jobId={job.id} />
            </>
          )
        ) : (
          <p className="muted">Invoice creation is available to owner and admin accounts.</p>
        )}
      </section>

      <section className="card">
        <h2>สรุปหลักฐานงานช่าง</h2>
        <ul style={{ marginBottom: 0, paddingLeft: '20px' }}>
          <li>{hasTechnicianNotes ? 'มีบันทึกช่างแล้ว' : 'ยังไม่มีบันทึกช่าง'}</li>
          <li>{photoCount > 0 ? `มีรูปหน้างานแล้ว ${photoCount} รูป` : 'ยังไม่มีรูปหน้างาน'}</li>
          <li>รายการตรวจงานยังไม่ได้ถูกบันทึกลงระบบ</li>
        </ul>
      </section>
    </main>
  );
}
