import { Nav } from '../../components/Nav';
import { CreateCustomerForm } from './CreateCustomerForm';
import { CreateServiceLocationForm } from './CreateServiceLocationForm';

type Customer = {
  id: string;
  fullName: string;
  phone: string;
  notes: string | null;
  createdAt: string;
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

export default async function CustomersPage() {
  const customers = await getCustomers();

  return (
    <main className="container">
      <Nav />
      <section className="card">
        <h1>ลูกค้า</h1>
        <p className="muted">รายชื่อลูกค้าจากระบบจริง</p>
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
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>{customer.fullName}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>{maskPhone(customer.phone)}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>{customer.notes ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
