import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '../../../components/AppShell';
import { SummaryCards } from '../../../components/SummaryCards';
import { CreateAirconUnitForm } from './CreateAirconUnitForm';
import { CustomerAirconUnitsSection } from './CustomerAirconUnitsSection';
import { CustomerInfoCard } from './CustomerInfoCard';
import { CustomerJobsTable } from './CustomerJobsTable';
import { CustomerServiceLocationsSection } from './CustomerServiceLocationsSection';
import { getCustomerDetail } from './customer-detail.api';
import { buildCustomerMetrics } from './customer-detail.metrics';

type CustomerDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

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
          <p className="page-header__subtitle">เธเนเธญเธกเธนเธฅเธฅเธนเธเธเนเธฒเธเธฒเธเธฃเธฐเธเธเธเธฃเธดเธ</p>
        </div>
        <div className="page-header__actions">
          <Link href="/customers" className="muted">
            เธเธฅเธฑเธเนเธเธซเธเนเธฒเธฅเธนเธเธเนเธฒ
          </Link>
        </div>
      </section>

      <CustomerInfoCard customer={customer} />

      <SummaryCards items={metrics} />

      <CustomerServiceLocationsSection locations={customer.locations} />

      <CreateAirconUnitForm customerId={customer.id} serviceLocations={customer.locations} />

      <CustomerAirconUnitsSection customerId={customer.id} units={customer.units} />

      <CustomerJobsTable jobs={customer.jobs} />
    </AppShell>
  );
}
