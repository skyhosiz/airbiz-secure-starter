import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentAuthIdentity } from '../auth/session';
import { AppShell } from '../../components/AppShell';
import { SummaryCards } from '../../components/SummaryCards';
import { CreateCustomerForm } from './CreateCustomerForm';
import { CreateServiceLocationForm } from './CreateServiceLocationForm';
import { getCustomerListSummary, type CustomerListSummary } from './customers-list-summary.api';

const CUSTOMERS_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN', 'DISPATCHER']);

function canAccessCustomers(role: string) {
  return CUSTOMERS_ALLOWED_ROLES.has(role);
}

function buildCustomerMetrics(summary: CustomerListSummary) {
  return [
    { title: 'ลูกค้าทั้งหมด', value: summary.totalCustomers },
    { title: 'ที่อยู่บริการทั้งหมด', value: summary.serviceLocationCount },
    { title: 'ลูกค้ายังไม่มีที่อยู่บริการ', value: summary.customersWithoutServiceLocation },
  ];
}

export default async function CustomersPage() {
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect('/login?redirectTo=/customers');
  }

  if (!canAccessCustomers(identity.role)) {
    return (
      <AppShell>
        <section className="page-header">
          <div className="page-header__content">
            <p className="page-header__eyebrow">CRM</p>
            <h1>ลูกค้า</h1>
            <p className="page-header__subtitle">รายชื่อลูกค้าจากระบบจริง</p>
          </div>
          <div className="page-header__actions">
            <p className="muted">GET /customers/list-summary</p>
          </div>
        </section>

        <section className="card">
          <h2>ไม่มีสิทธิ์เข้าถึงหน้าลูกค้า</h2>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดูและจัดการข้อมูลลูกค้า</p>
        </section>
      </AppShell>
    );
  }

  const summary = await getCustomerListSummary();
  const customers = summary.customers;
  const metrics = buildCustomerMetrics(summary);

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">CRM</p>
          <h1>ลูกค้า</h1>
          <p className="page-header__subtitle">รายชื่อลูกค้าจากระบบจริง</p>
        </div>
        <div className="page-header__actions">
          <p className="muted">GET /customers/list-summary</p>
        </div>
      </section>

      <SummaryCards items={metrics} />

      <CreateCustomerForm />
      <CreateServiceLocationForm />

      {customers.length === 0 ? (
        <section className="card">
          <h2>ยังไม่มีลูกค้า</h2>
          <p className="muted">เมื่อลูกค้าถูกเพิ่มจาก API รายการจะแสดงที่นี่</p>
        </section>
      ) : (
        <section className="card jobs-table-card">
          <table className="jobs-table">
            <thead>
              <tr>
                <th className="jobs-table__header">ชื่อ</th>
                <th className="jobs-table__header">เบอร์โทร</th>
                <th className="jobs-table__header">ที่อยู่บริการ</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id} className="customer-table__row">
                  <td className="jobs-table__cell">
                    <div className="customer-table__identity">
                      <Link href={`/customers/${customer.id}`} className="customer-table__link">
                        {customer.fullName}
                      </Link>
                    </div>
                  </td>
                  <td className="jobs-table__cell">
                    <span className="customer-table__phone">***{customer.phoneLast4}</span>
                  </td>
                  <td className="jobs-table__cell">
                    {customer.locationCount === 0 ? (
                      <span className="muted">ยังไม่มีที่อยู่บริการ</span>
                    ) : (
                      <span>{customer.latestLocationLabel ?? `${customer.locationCount} แห่ง`}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </AppShell>
  );
}
