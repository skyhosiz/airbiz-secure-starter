// RTE: Shows authorized staff a branch-scoped queue of pending payment evidence.
// Boundary: staff navigation-only review queue; does not verify/reject payments, expose slip storage keys, or create public slip viewing.
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '../../../components/AppShell';
import { getCurrentAuthIdentity } from '../../auth/session';
import { formatDateTime, formatMoney, getPaymentStatusBadgeClass } from '../../invoices/invoice-status';
import { getInvoices, type InvoicePayment, type StaffInvoice, type StaffPaymentIntent } from '../../invoices/invoices.api';
import { PendingPaymentReviewGuidance } from './PendingPaymentReviewGuidance';

const PAYMENT_REVIEW_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN', 'ACCOUNTANT']);

type PendingPaymentReviewRow = {
  invoice: StaffInvoice;
  payment: InvoicePayment;
  paymentIntent: StaffPaymentIntent | null;
  flags: PendingPaymentReviewFlag[];
};

type PendingPaymentReviewFlag = {
  code: 'DUPLICATE_PENDING_EVIDENCE' | 'AMOUNT_MISMATCH' | 'MISSING_OR_EXPIRED_INTENT';
  detail: string;
};

function canAccessPaymentReview(role: string) {
  return PAYMENT_REVIEW_ALLOWED_ROLES.has(role);
}

function parseMoney(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
}

function hasActiveIntent(paymentIntent: StaffPaymentIntent | null, now: Date) {
  if (!paymentIntent || paymentIntent.status !== 'ACTIVE') {
    return false;
  }

  const expiresAt = new Date(paymentIntent.expiresAt);
  return !Number.isNaN(expiresAt.getTime()) && expiresAt > now;
}

function getPendingPaymentFlags(
  invoice: StaffInvoice,
  payment: InvoicePayment,
  paymentIntent: StaffPaymentIntent | null,
  pendingPaymentCount: number,
  now: Date,
): PendingPaymentReviewFlag[] {
  const flags: PendingPaymentReviewFlag[] = [];
  const paymentAmount = parseMoney(payment.amount);
  const invoiceTotal = parseMoney(invoice.total);

  if (pendingPaymentCount > 1) {
    flags.push({
      code: 'DUPLICATE_PENDING_EVIDENCE',
      detail: 'มีหลักฐานรอตรวจมากกว่า 1 รายการในใบแจ้งหนี้นี้',
    });
  }

  if (paymentAmount === null || invoiceTotal === null || Math.abs(paymentAmount - invoiceTotal) >= 0.01) {
    flags.push({
      code: 'AMOUNT_MISMATCH',
      detail: `ยอดหลักฐาน ${formatMoney(payment.amount)} ไม่ตรงกับยอดใบแจ้งหนี้ ${formatMoney(invoice.total)}`,
    });
  }

  if (!hasActiveIntent(paymentIntent, now)) {
    flags.push({
      code: 'MISSING_OR_EXPIRED_INTENT',
      detail: paymentIntent
        ? 'เลขอ้างอิงการชำระเงินไม่พร้อมใช้งานหรือหมดอายุแล้ว'
        : 'ไม่มีเลขอ้างอิงการชำระเงินสำหรับรายการนี้',
    });
  }

  return flags;
}

function getPendingPaymentRows(invoices: StaffInvoice[], now = new Date()): PendingPaymentReviewRow[] {
  return invoices.flatMap((invoice) =>
    invoice.payments.filter((payment) => payment.status === 'PENDING_VERIFICATION').map((payment, _index, pendingPayments) => {
      const paymentIntent = invoice.paymentIntents[0] ?? null;

      return {
        invoice,
        payment,
        paymentIntent,
        flags: getPendingPaymentFlags(invoice, payment, paymentIntent, pendingPayments.length, now),
      };
    }),
  );
}

function PendingReviewFlags({ flags }: { flags: PendingPaymentReviewFlag[] }) {
  if (flags.length === 0) {
    return null;
  }

  return (
    <div style={{ display: 'grid', gap: 6 }}>
      {flags.map((flag) => (
        <div key={flag.code} className="jobs-table__secondary" data-testid="pending-payment-review-flag">
          <span className="status-badge status-badge--scheduled">ตรวจเพิ่ม</span> {flag.detail}
        </div>
      ))}
    </div>
  );
}

function PendingPaymentRows({ rows }: { rows: PendingPaymentReviewRow[] }) {
  if (rows.length === 0) {
    return (
      <section className="card" data-testid="pending-payment-review-empty">
        <h2>ไม่มีหลักฐานที่รอตรวจ</h2>
        <p className="muted">เมื่อมีลูกค้าอัปโหลดสลิปและสถานะยังเป็น PENDING_VERIFICATION รายการจะปรากฏที่หน้านี้</p>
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
            <th className="jobs-table__header">Evidence</th>
            <th className="jobs-table__header">Payment intent</th>
            <th className="jobs-table__header">Triage</th>
            <th className="jobs-table__header">Review</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ invoice, payment, paymentIntent, flags }) => (
            <tr key={payment.id} data-testid="pending-payment-review-row">
              <td className="jobs-table__cell">
                <Link href={`/invoices/${invoice.id}`}>{invoice.invoiceNumber}</Link>
                <div className="jobs-table__secondary">Job {invoice.job.id.slice(-8)}</div>
              </td>
              <td className="jobs-table__cell">
                <div>{invoice.job.customer.fullName}</div>
                <div className="jobs-table__secondary">{invoice.job.serviceType}</div>
                <div className="jobs-table__secondary">{invoice.job.serviceLocation.label}</div>
              </td>
              <td className="jobs-table__cell">
                <span className={getPaymentStatusBadgeClass(payment.status)}>{payment.status}</span>
                <div className="jobs-table__secondary">
                  {payment.method} {formatMoney(payment.amount)}
                </div>
                {payment.reference ? <div className="jobs-table__secondary">Ref: {payment.reference}</div> : null}
                <div className="jobs-table__secondary">Submitted: {formatDateTime(payment.submittedAt)}</div>
              </td>
              <td className="jobs-table__cell">
                {paymentIntent ? (
                  <>
                    <div data-testid="pending-payment-intent-reference">{paymentIntent.reference}</div>
                    <div className="jobs-table__secondary">
                      {paymentIntent.status} · {formatMoney(paymentIntent.expectedAmount)} {paymentIntent.currency}
                    </div>
                    <div className="jobs-table__secondary">Expires: {formatDateTime(paymentIntent.expiresAt)}</div>
                  </>
                ) : (
                  <span className="muted">No payment intent reference</span>
                )}
              </td>
              <td className="jobs-table__cell">
                <PendingReviewFlags flags={flags} />
              </td>
              <td className="jobs-table__cell">
                <Link className="button" href={`/invoices/${invoice.id}`} data-testid="pending-payment-review-link">
                  เปิดใบแจ้งหนี้เพื่อตรวจ
                </Link>
                <div className="jobs-table__secondary" data-testid="pending-payment-review-link-note">
                  Verify/Reject ทำในหน้าใบแจ้งหนี้หลังตรวจสลิปและเลขอ้างอิง
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default async function PendingPaymentReviewPage() {
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect('/login?redirectTo=/payments/review');
  }

  if (!canAccessPaymentReview(identity.role)) {
    return (
      <AppShell>
        <section className="card" data-testid="pending-payment-review-denied">
          <h1>ไม่มีสิทธิ์เข้าคิวตรวจหลักฐานชำระเงิน</h1>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดูหรือยืนยันหลักฐานการชำระเงิน</p>
        </section>
      </AppShell>
    );
  }

  const invoices = await getInvoices();
  const rows = invoices ? getPendingPaymentRows(invoices) : [];

  return (
    <AppShell>
      <section className="page-header" data-testid="pending-payment-review-page">
        <div className="page-header__content">
          <p className="page-header__eyebrow">Payments</p>
          <h1>คิวตรวจหลักฐานชำระเงิน</h1>
          <p className="page-header__subtitle">
            รายการนี้ช่วยให้ทีมพบสลิปที่รอการตรวจสอบ สลิปและเลขอ้างอิงเป็นหลักฐาน/ข้อมูลประกอบเท่านั้น
            ต้องให้พนักงานตรวจสอบก่อนใบแจ้งหนี้จะเป็น PAID
          </p>
        </div>
        <div className="page-header__actions">
          <Link href="/invoices" className="button">
            ดูใบแจ้งหนี้ทั้งหมด
          </Link>
        </div>
      </section>
      <PendingPaymentReviewGuidance />

      {!invoices ? (
        <section className="card">
          <h2>ยังโหลดคิวตรวจหลักฐานไม่ได้</h2>
          <p className="muted">ตรวจสอบ API แล้วลองใหม่อีกครั้ง</p>
        </section>
      ) : (
        <PendingPaymentRows rows={rows} />
      )}
    </AppShell>
  );
}
