// RTE: Renders staff invoice detail and manual payment review controls.
// Boundary: staff UI only; does not create invoices, upload files, render QR codes, or issue receipts/tax invoices.
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AppShell } from '../../../components/AppShell';
import { getCurrentAuthIdentity } from '../../auth/session';
import { InvoicePublicPaymentLinkControls } from '../InvoicePublicPaymentLinkControls';
import { InvoicePaymentInstructions } from '../InvoicePaymentInstructions';
import { InvoicePaymentReviewActions } from '../InvoicePaymentReviewActions';
import { InvoicePaymentSlipForm } from '../InvoicePaymentSlipForm';
import { formatDateTime, formatMoney, getInvoiceStatusBadgeClass, getPaymentStatusBadgeClass } from '../invoice-status';
import { getInvoice, type InvoicePayment } from '../invoices.api';

type InvoiceDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const INVOICE_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN', 'ACCOUNTANT']);

function canAccessInvoices(role: string) {
  return INVOICE_ALLOWED_ROLES.has(role);
}

function getBrowserApiUrl() {
  return process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
}

function PaymentHistory({ invoiceId, payments }: { invoiceId: string; payments: InvoicePayment[] }) {
  if (payments.length === 0) {
    return (
      <section className="card">
        <h2>Payment history</h2>
        <p className="muted">ยังไม่มีหลักฐานการชำระเงินสำหรับใบแจ้งหนี้นี้</p>
      </section>
    );
  }

  return (
    <section className="card jobs-table-card">
      <table className="jobs-table">
        <thead>
          <tr>
            <th className="jobs-table__header">Status</th>
            <th className="jobs-table__header">Method / amount</th>
            <th className="jobs-table__header">Slip proof</th>
            <th className="jobs-table__header">Submitted / verified</th>
            <th className="jobs-table__header">Review</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td className="jobs-table__cell">
                <span className={getPaymentStatusBadgeClass(payment.status)}>{payment.status}</span>
                {payment.rejectionReason ? <div className="jobs-table__secondary">{payment.rejectionReason}</div> : null}
              </td>
              <td className="jobs-table__cell">
                <div>{payment.method}</div>
                <div className="jobs-table__secondary">{formatMoney(payment.amount)}</div>
                {payment.reference ? <div className="jobs-table__secondary">Ref: {payment.reference}</div> : null}
              </td>
              <td className="jobs-table__cell">
                {payment.slipObjectKey ? (
                  <a
                    className="button"
                    href={`${getBrowserApiUrl()}/invoices/${invoiceId}/payments/${payment.id}/slip-file`}
                    target="_blank"
                    rel="noreferrer"
                    data-testid="invoice-slip-view"
                  >
                    View slip
                  </a>
                ) : (
                  <span className="muted">No slip file</span>
                )}
              </td>
              <td className="jobs-table__cell">
                <div>Submitted: {formatDateTime(payment.submittedAt)}</div>
                <div className="jobs-table__secondary">Paid: {formatDateTime(payment.paidAt)}</div>
                <div className="jobs-table__secondary">Verified: {formatDateTime(payment.verifiedAt)}</div>
              </td>
              <td className="jobs-table__cell">
                {payment.status === 'PENDING_VERIFICATION' ? (
                  <InvoicePaymentReviewActions invoiceId={invoiceId} paymentId={payment.id} />
                ) : (
                  <span className="muted">No pending action</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default async function InvoiceDetailPage({ params }: InvoiceDetailPageProps) {
  const { id } = await params;
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect(`/login?redirectTo=/invoices/${id}`);
  }

  if (!canAccessInvoices(identity.role)) {
    return (
      <AppShell>
        <section className="card">
          <Link href="/invoices" className="muted">
            กลับไปหน้าใบแจ้งหนี้
          </Link>
          <h1>ไม่มีสิทธิ์เข้าถึงใบแจ้งหนี้</h1>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดูหรือยืนยันการชำระเงิน</p>
        </section>
      </AppShell>
    );
  }

  const invoice = await getInvoice(id);

  if (!invoice) {
    notFound();
  }

  if (invoice === 'unavailable') {
    return (
      <AppShell>
        <section className="card">
          <Link href="/invoices" className="muted">
            กลับไปหน้าใบแจ้งหนี้
          </Link>
          <h1>ยังโหลดใบแจ้งหนี้ไม่ได้</h1>
          <p className="muted">ตรวจสอบ API แล้วลองใหม่อีกครั้ง</p>
        </section>
      </AppShell>
    );
  }

  const isPaid = invoice.status === 'PAID';

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">Invoices</p>
          <h1>{invoice.invoiceNumber}</h1>
          <p className="page-header__subtitle">ตรวจสอบหลักฐานชำระเงินแบบ PromptPay/โอนธนาคารโดยทีมภายใน</p>
        </div>
        <div className="page-header__actions">
          <Link href="/invoices" className="button">
            Back to invoices
          </Link>
        </div>
      </section>

      <section className="card">
        <h2>Invoice summary</h2>
        <dl className="grid">
          <div>
            <dt className="muted">Status</dt>
            <dd style={{ margin: 0 }}>
              <span className={getInvoiceStatusBadgeClass(invoice.status)}>{invoice.status}</span>
            </dd>
          </div>
          <div>
            <dt className="muted">Customer</dt>
            <dd style={{ margin: 0 }}>{invoice.job.customer.fullName}</dd>
          </div>
          <div>
            <dt className="muted">Service</dt>
            <dd style={{ margin: 0 }}>{invoice.job.serviceType}</dd>
          </div>
          <div>
            <dt className="muted">Service location</dt>
            <dd style={{ margin: 0 }}>{invoice.job.serviceLocation.label}</dd>
          </div>
          <div>
            <dt className="muted">Subtotal</dt>
            <dd style={{ margin: 0 }}>{formatMoney(invoice.subtotal)}</dd>
          </div>
          <div>
            <dt className="muted">Tax</dt>
            <dd style={{ margin: 0 }}>{formatMoney(invoice.taxAmount)}</dd>
          </div>
          <div>
            <dt className="muted">Total</dt>
            <dd style={{ margin: 0 }}>{formatMoney(invoice.total)}</dd>
          </div>
          <div>
            <dt className="muted">Issued</dt>
            <dd style={{ margin: 0 }}>{formatDateTime(invoice.issuedAt)}</dd>
          </div>
          <div>
            <dt className="muted">Due</dt>
            <dd style={{ margin: 0 }}>{formatDateTime(invoice.dueAt)}</dd>
          </div>
          <div>
            <dt className="muted">Paid</dt>
            <dd style={{ margin: 0 }}>{formatDateTime(invoice.paidAt)}</dd>
          </div>
        </dl>
      </section>

      <InvoicePaymentInstructions
        invoiceNumber={invoice.invoiceNumber}
        total={invoice.total}
        dueAt={invoice.dueAt}
        status={invoice.status}
      />

      <InvoicePublicPaymentLinkControls invoiceId={invoice.id} disabled={isPaid} />
      <InvoicePaymentSlipForm invoiceId={invoice.id} disabled={isPaid} />
      {isPaid ? (
        <section className="card">
          <h2>Payment submission closed</h2>
          <p className="muted">ใบแจ้งหนี้นี้ถูกยืนยันว่าชำระแล้ว จึงไม่เปิดรับหลักฐานใหม่ในหน้านี้</p>
        </section>
      ) : null}

      <PaymentHistory invoiceId={invoice.id} payments={invoice.payments} />
    </AppShell>
  );
}
