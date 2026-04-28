import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCurrentAuthIdentity } from '../auth/session';
import { AppShell } from '../../components/AppShell';
import { SummaryCards } from '../../components/SummaryCards';
import { CreateCustomerForm } from './CreateCustomerForm';
import { CreateServiceLocationForm } from './CreateServiceLocationForm';

type Customer = {
  id: string;
  fullName: string;
  phone: string;
  notes: string | null;
  createdAt: string;
  locations: ServiceLocation[];
};

type ServiceLocation = {
  id: string;
  label: string;
  addressLine1: string;
  district: string | null;
  province: string | null;
  postalCode: string | null;
};

const CUSTOMERS_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN', 'DISPATCHER']);

function canAccessCustomers(role: string) {
  return CUSTOMERS_ALLOWED_ROLES.has(role);
}

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

async function getCustomers(): Promise<Customer[]> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/customers`, {
    cache: 'no-store',
    headers: {
      Cookie: await getCookieHeader(),
    },
  });

  if (!response.ok) {
    throw new Error('โหลดรายชื่อลูกค้าไม่สำเร็จ');
  }

  return response.json();
}

function maskPhone(phone: string) {
  return phone.replace(/(\d{3})\d+(\d{2})$/, '$1***$2');
}

function formatServiceLocationArea(location: ServiceLocation) {
  return [location.district, location.province, location.postalCode].filter(Boolean).join(' ') || '-';
}

function buildCustomerMetrics(customers: Customer[]) {
  const serviceLocationCount = customers.reduce((total, customer) => total + customer.locations.length, 0);
  const customersWithoutServiceLocation = customers.filter((customer) => customer.locations.length === 0).length;

  return [
    { title: 'ลูกค้าทั้งหมด', value: customers.length },
    { title: 'ที่อยู่บริการทั้งหมด', value: serviceLocationCount },
    { title: 'ลูกค้ายังไม่มีที่อยู่บริการ', value: customersWithoutServiceLocation },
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
            <p className="muted">GET /customers</p>
          </div>
        </section>

        <section className="card">
          <h2>ไม่มีสิทธิ์เข้าถึงหน้าลูกค้า</h2>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดูและจัดการข้อมูลลูกค้า</p>
        </section>
      </AppShell>
    );
  }

  const customers = await getCustomers();
  const metrics = buildCustomerMetrics(customers);

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">CRM</p>
          <h1>ลูกค้า</h1>
          <p className="page-header__subtitle">รายชื่อลูกค้าจากระบบจริง</p>
        </div>
        <div className="page-header__actions">
          <p className="muted">GET /customers</p>
        </div>
      </section>

      <SummaryCards items={metrics} />

      <CreateCustomerForm />
      <CreateServiceLocationForm customers={customers} />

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
                <th className="jobs-table__header">หมายเหตุ</th>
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
                    <div className="customer-table__locations">
                      {customer.locations.length === 0 ? (
                        <span className="muted">ยังไม่มีที่อยู่บริการ</span>
                      ) : (
                        <ul className="customer-service-location-list">
                          {customer.locations.map((location) => (
                            <li key={location.id} className="customer-service-location-list__item">
                              <strong className="customer-service-location-list__label">{location.label}</strong>
                              <div className="customer-service-location-list__address">{location.addressLine1}</div>
                              <div className="muted">{formatServiceLocationArea(location)}</div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </td>
                  <td className="jobs-table__cell">
                    <span className="customer-table__phone">{maskPhone(customer.phone)}</span>
                  </td>
                  <td className="jobs-table__cell customer-table__notes">{customer.notes ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </AppShell>
  );
}
