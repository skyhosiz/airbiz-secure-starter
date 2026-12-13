import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getCurrentAuthIdentity } from '../../auth/session';
import { AppShell } from '../../../components/AppShell';
import { SummaryCards } from '../../../components/SummaryCards';
import { CreateAirconUnitForm } from './CreateAirconUnitForm';
import { CustomerAirconUnitsSection } from './CustomerAirconUnitsSection';
import { CustomerInfoCard } from './CustomerInfoCard';
import { CustomerJobsTable } from './CustomerJobsTable';
import { CustomerOperationalNextAction } from './CustomerOperationalNextAction';
import { CustomerServiceLocationsSection } from './CustomerServiceLocationsSection';
import { getCustomerDetail } from './customer-detail.api';
import { buildCustomerMetrics } from './customer-detail.metrics';

type CustomerDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const CUSTOMERS_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN', 'DISPATCHER']);

function canAccessCustomers(role: string) {
  return CUSTOMERS_ALLOWED_ROLES.has(role);
}

export default async function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  const { id } = await params;
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect(`/login?redirectTo=${encodeURIComponent(`/customers/${id}`)}`);
  }

  if (!canAccessCustomers(identity.role)) {
    return (
      <AppShell>
        <section className="page-header">
          <div className="page-header__content">
            <p className="page-header__eyebrow">CRM</p>
            <h1>ข้อมูลลูกค้า</h1>
            <p className="page-header__subtitle">ข้อมูลลูกค้าจากระบบจริง</p>
          </div>
          <div className="page-header__actions">
            <Link href="/customers" className="muted">
              กลับไปหน้าลูกค้า
            </Link>
          </div>
        </section>

        <section className="card">
          <h2>ไม่มีสิทธิ์เข้าถึงหน้าลูกค้า</h2>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดูและจัดการข้อมูลลูกค้า</p>
        </section>
      </AppShell>
    );
  }

  const detail = await getCustomerDetail(id);

  if (!detail) {
    notFound();
  }

  const { customer, locations, jobs, units, rowLimit } = detail;
  const metrics = buildCustomerMetrics(detail.metrics);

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

      <CustomerInfoCard customer={customer} />

      <SummaryCards items={metrics} />

      <CustomerOperationalNextAction customerId={customer.id} locations={locations} jobs={jobs} />

      <CustomerServiceLocationsSection customerId={customer.id} locations={locations} />

      <CreateAirconUnitForm customerId={customer.id} serviceLocations={locations} />

      <CustomerAirconUnitsSection customerId={customer.id} units={units} />

      <CustomerJobsTable jobs={jobs} totalJobs={detail.metrics.totalJobs} rowLimit={rowLimit} />
    </AppShell>
  );
}
