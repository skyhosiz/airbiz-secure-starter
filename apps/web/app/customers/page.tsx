import Link from 'next/link';
import { AppShell } from '../../components/AppShell';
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

async function getCustomers(): Promise<Customer[]> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/customers`, { cache: 'no-store' });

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

      <section className="grid">
        {metrics.map((item) => (
          <div className="card" key={item.title}>
            <p className="muted">{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </section>

      <CreateCustomerForm />
      <CreateServiceLocationForm customers={customers} />

      {customers.length === 0 ? (
        <section className="card">
          <h2>ยังไม่มีลูกค้า</h2>
          <p className="muted">เมื่อลูกค้าถูกเพิ่มจาก API รายการจะแสดงที่นี่</p>
        </section>
      ) : (
        <section className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>ชื่อ</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>เบอร์โทร</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>หมายเหตุ</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>
                    <div>
                      <Link href={`/customers/${customer.id}`} style={{ textDecoration: 'underline' }}>
                        {customer.fullName}
                      </Link>
                    </div>
                    <div style={{ marginTop: '8px' }}>
                      {customer.locations.length === 0 ? (
                        <span className="muted">ยังไม่มีที่อยู่บริการ</span>
                      ) : (
                        <ul style={{ margin: 0, paddingLeft: '18px' }}>
                          {customer.locations.map((location) => (
                            <li key={location.id} style={{ marginBottom: '8px' }}>
                              <strong>{location.label}</strong>
                              <div>{location.addressLine1}</div>
                              <div className="muted">{formatServiceLocationArea(location)}</div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>{maskPhone(customer.phone)}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>{customer.notes ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </AppShell>
  );
}
