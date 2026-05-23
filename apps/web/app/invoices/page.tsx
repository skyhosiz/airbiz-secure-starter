// RTE: Renders the staff invoice list from branch-scoped API data.
// Boundary: SSR list page only; does not create invoices, upload slips, render QR codes, or call payment providers.
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '../../components/AppShell';
import { getCurrentAuthIdentity } from '../auth/session';
import { formatDateTime, formatMoney, getInvoiceStatusBadgeClass, getPaymentStatusBadgeClass } from './invoice-status';
import { getInvoiceListSummary, type StaffInvoiceListItem } from './invoices-list-summary.api';

const INVOICE_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN', 'ACCOUNTANT']);

function canAccessInvoices(role: string) {
  return INVOICE_ALLOWED_ROLES.has(role);
}

function getLatestPayment(invoice: StaffInvoiceListItem) {
  return invoice.payments[0] ?? null;
}

function InvoiceRows({ invoices }: { invoices: StaffInvoiceListItem[] }) {
  if (invoices.length === 0) {
    return (
      <section className="card">
        <h2>ยังไม่มีใบแจ้งหนี้</h2>
        <p className="muted">เมื่อมีใบแจ้งหนี้จาก API แล้ว รายการจะปรากฏที่หน้านี้</p>
      </section>
    );
  }

  return (
    <section className="card jobs-table-card">
      <table className="jobs-table">
        <thead>
          <tr>
            <th className="jobs-table__header">Invoice</th>
            <th className="jobs-table__header">Customer / service</th>
            <th className="jobs-table__header">Total</th>
            <th className="jobs-table__header">Invoice status</th>
            <th className="jobs-table__header">Latest payment</th>
            <th className="jobs-table__header">Issued</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => {
            const latestPayment = getLatestPayment(invoice);

            return (
              <tr key={invoice.id}>
                <td className="jobs-table__cell">
                  <Link href={`/invoices/${invoice.id}`}>{invoice.invoiceNumber}</Link>
                  <div className="jobs-table__secondary">Job {invoice.job.id.slice(-8)}</div>
                </td>
                <td className="jobs-table__cell">
                  <div>{invoice.job.customer.fullName}</div>
                  <div className="jobs-table__secondary">{invoice.job.serviceType}</div>
                  <div className="jobs-table__secondary">{invoice.job.serviceLocation.label}</div>
                </td>
                <td className="jobs-table__cell">{formatMoney(invoice.total)}</td>
                <td className="jobs-table__cell">
                  <span className={getInvoiceStatusBadgeClass(invoice.status)}>{invoice.status}</span>
                </td>
                <td className="jobs-table__cell">
                  {latestPayment ? (
                    <>
                      <span className={getPaymentStatusBadgeClass(latestPayment.status)}>{latestPayment.status}</span>
                      <div className="jobs-table__secondary">
                        {latestPayment.method} {formatMoney(latestPayment.amount)}
                      </div>
                    </>
                  ) : (
                    <span className="muted">No payment submitted</span>
                  )}
                </td>
                <td className="jobs-table__cell">{formatDateTime(invoice.issuedAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export default async function InvoicesPage() {
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect('/login?redirectTo=/invoices');
  }

  if (!canAccessInvoices(identity.role)) {
    return (
      <AppShell>
        <section className="page-header">
          <div className="page-header__content">
            <p className="page-header__eyebrow">Invoices</p>
            <h1>ใบแจ้งหนี้</h1>
            <p className="page-header__subtitle">รายการใบแจ้งหนี้และสถานะการชำระเงินสำหรับทีมภายใน</p>
          </div>
        </section>

        <section className="card">
          <h2>ไม่มีสิทธิ์เข้าถึงใบแจ้งหนี้</h2>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดูหรือยืนยันการชำระเงิน</p>
        </section>
      </AppShell>
    );
  }

  const summary = await getInvoiceListSummary();

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">Invoices</p>
          <h1>ใบแจ้งหนี้</h1>
          <p className="page-header__subtitle">ตรวจสอบใบแจ้งหนี้และหลักฐานโอนเงินแบบ PromptPay/โอนธนาคาร</p>
        </div>
        <div className="page-header__actions">
          <p className="muted">GET /invoices</p>
        </div>
      </section>

      {!summary ? (
        <section className="card">
          <h2>ยังโหลดใบแจ้งหนี้ไม่ได้</h2>
          <p className="muted">ตรวจสอบ API แล้วลองใหม่อีกครั้ง</p>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>รายการใบแจ้งหนี้ล่าสุด</h2>
            <p className="muted">
              ตารางแสดงใบแจ้งหนี้สูงสุด {summary.rowLimit} รายการแรก จากทั้งหมด {summary.totalInvoices} รายการในสาขานี้
            </p>
          </section>
          <InvoiceRows invoices={summary.invoices} />
        </>
      )}
    </AppShell>
  );
}
