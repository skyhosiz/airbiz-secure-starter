// RTE: Renders the customer-facing public invoice payment page by secure payment token.
// Boundary: public customer UI only; does not use staff auth, staff navigation, public slip viewing, OCR, or auto-payment.
import { formatDateTime, formatMoney } from '../../invoices/invoice-status';
import { PublicPaymentSlipForm } from './PublicPaymentSlipForm';
import { getPublicPaymentInvoice, type PublicPaymentInvoice, type PublicPaymentStatus } from './public-payment.api';

type PublicPaymentPageProps = {
  params: Promise<{
    token: string;
  }>;
};

const PAYMENT_STATUS_LABELS: Record<PublicPaymentStatus, string> = {
  AWAITING_PAYMENT: 'รอส่งหลักฐานการชำระเงิน',
  PENDING_VERIFICATION: 'ส่งหลักฐานแล้ว รอเจ้าหน้าที่ตรวจสอบ',
  PAID: 'ชำระแล้ว',
  CLOSED: 'ปิดการชำระเงิน',
};

function getPaymentStatusBadgeClass(status: PublicPaymentStatus) {
  const statusClass =
    status === 'PAID' ? 'completed' : status === 'CLOSED' ? 'cancelled' : status === 'PENDING_VERIFICATION' ? 'in-progress' : 'scheduled';

  return `status-badge status-badge--${statusClass}`;
}

function InvalidPaymentLink() {
  return (
    <main className="container">
      <section className="card" data-testid="public-payment-invalid">
        <h1>ลิงก์ชำระเงินไม่พร้อมใช้งาน</h1>
        <p className="muted">ลิงก์นี้อาจหมดอายุ ถูกยกเลิก หรือไม่ถูกต้อง กรุณาติดต่อทีมงานเพื่อขอลิงก์ใหม่</p>
      </section>
    </main>
  );
}

function PublicPaymentUnavailable() {
  return (
    <main className="container">
      <section className="card" data-testid="public-payment-error">
        <h1>ยังโหลดข้อมูลชำระเงินไม่ได้</h1>
        <p className="muted">กรุณาลองใหม่อีกครั้ง หากยังใช้งานไม่ได้ให้ติดต่อทีมงาน</p>
      </section>
    </main>
  );
}

function PublicInvoiceSummary({ invoice }: { invoice: PublicPaymentInvoice }) {
  return (
    <section className="card" data-testid="public-invoice-summary">
      <h2>รายละเอียดใบแจ้งหนี้</h2>
      <dl className="grid">
        <div>
          <dt className="muted">เลขใบแจ้งหนี้</dt>
          <dd style={{ margin: 0 }}>{invoice.invoiceNumber}</dd>
        </div>
        <div>
          <dt className="muted">สถานะ</dt>
          <dd style={{ margin: 0 }}>
            <span className={getPaymentStatusBadgeClass(invoice.paymentStatus)} data-testid="public-payment-status">
              {PAYMENT_STATUS_LABELS[invoice.paymentStatus]}
            </span>
          </dd>
        </div>
        <div>
          <dt className="muted">ยอดที่ต้องชำระ</dt>
          <dd style={{ margin: 0 }}>{formatMoney(invoice.total)}</dd>
        </div>
        <div>
          <dt className="muted">กำหนดชำระ</dt>
          <dd style={{ margin: 0 }}>{formatDateTime(invoice.dueAt)}</dd>
        </div>
        <div>
          <dt className="muted">ชื่อลูกค้า</dt>
          <dd style={{ margin: 0 }}>{invoice.customer.fullName}</dd>
        </div>
        <div>
          <dt className="muted">งานบริการ</dt>
          <dd style={{ margin: 0 }}>{invoice.service.type}</dd>
        </div>
        <div>
          <dt className="muted">สถานที่บริการ</dt>
          <dd style={{ margin: 0 }}>{invoice.service.locationLabel}</dd>
        </div>
        <div>
          <dt className="muted">ผู้ให้บริการ</dt>
          <dd style={{ margin: 0 }}>{invoice.business.name}</dd>
        </div>
      </dl>
    </section>
  );
}

function PublicPaymentInstructions({ invoice }: { invoice: PublicPaymentInvoice }) {
  const paymentReference = invoice.paymentIntent?.reference ?? null;

  return (
    <section className="card" data-testid="public-thai-payment-instructions">
      <h2>คำแนะนำการชำระเงิน</h2>
      <dl className="grid">
        <div>
          <dt className="muted">ยอดชำระ</dt>
          <dd style={{ margin: 0 }}>{formatMoney(invoice.paymentInstructions.total)}</dd>
        </div>
        <div>
          <dt className="muted">หมายเหตุการโอน</dt>
          <dd style={{ margin: 0 }}>{invoice.paymentInstructions.invoiceNumber}</dd>
        </div>
        {paymentReference ? (
          <div>
            <dt className="muted">เลขอ้างอิงการชำระเงิน</dt>
            <dd data-testid="public-payment-reference" style={{ margin: 0, fontWeight: 700 }}>
              {paymentReference}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="muted">กำหนดชำระ</dt>
          <dd style={{ margin: 0 }}>{formatDateTime(invoice.paymentInstructions.dueAt)}</dd>
        </div>
        {invoice.paymentIntent?.expiresAt ? (
          <div>
            <dt className="muted">หมดอายุเลขอ้างอิง</dt>
            <dd style={{ margin: 0 }}>{formatDateTime(invoice.paymentIntent.expiresAt)}</dd>
          </div>
        ) : null}
      </dl>
      <p className="muted">
        กรุณาชำระผ่าน PromptPay หรือโอนธนาคารตามช่องทางที่ทีมงานแจ้งไว้ และใส่เลขใบแจ้งหนี้เป็นหมายเหตุถ้าแอปธนาคารรองรับ
      </p>
      <ul style={{ marginBottom: 0, paddingLeft: '20px' }}>
        {paymentReference ? (
          <li data-testid="public-payment-reference-note">
            ใช้เลขอ้างอิงนี้เมื่อโอนเงินหรือเมื่อติดต่อทีมงาน เลขอ้างอิงนี้ใช้สำหรับติดตามรายการเท่านั้น ไม่ใช่หลักฐานว่าเงินเข้าแล้ว
          </li>
        ) : null}
        <li>หลังชำระเงินแล้ว กรุณาอัปโหลดรูปสลิปในหน้านี้</li>
        <li>ระบบยังไม่ตรวจสอบยอดเงินอัตโนมัติและยังไม่มี OCR</li>
        <li>สถานะจะเป็นชำระแล้วหลังเจ้าหน้าที่ตรวจสอบและยืนยันเท่านั้น</li>
      </ul>
    </section>
  );
}

export default async function PublicPaymentPage({ params }: PublicPaymentPageProps) {
  const { token } = await params;
  const invoice = await getPublicPaymentInvoice(token);

  if (!invoice) {
    return <InvalidPaymentLink />;
  }

  if (invoice === 'unavailable') {
    return <PublicPaymentUnavailable />;
  }

  const uploadClosed = invoice.paymentStatus === 'PAID' || invoice.paymentStatus === 'CLOSED';

  return (
    <main className="container" data-testid="public-payment-page">
      <div className="page-stack">
        <section className="page-header">
          <div className="page-header__content">
            <p className="page-header__eyebrow">Airbiz Payment</p>
            <h1>{invoice.invoiceNumber}</h1>
            <p className="page-header__subtitle">ชำระเงินและส่งหลักฐานเพื่อให้เจ้าหน้าที่ตรวจสอบ</p>
          </div>
        </section>

        <PublicInvoiceSummary invoice={invoice} />
        <PublicPaymentInstructions invoice={invoice} />

        {uploadClosed ? (
          <section className="card" data-testid="public-upload-closed">
            <h2>ปิดการส่งหลักฐาน</h2>
            <p className="muted">{PAYMENT_STATUS_LABELS[invoice.paymentStatus]}</p>
          </section>
        ) : (
          <PublicPaymentSlipForm token={token} amount={invoice.total} />
        )}
      </div>
    </main>
  );
}
