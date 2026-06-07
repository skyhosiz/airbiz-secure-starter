// RTE: Displays invoice payment evidence history and staff review outcomes.
// Boundary: display-only payment history; does not submit reviews or change payment state.
import { InvoicePaymentReviewActions } from './InvoicePaymentReviewActions';
import { formatDateTime, formatMoney, getPaymentMethodLabel, getPaymentStatusBadgeClass, getPaymentStatusLabel } from './invoice-status';
import { type InvoicePayment } from './invoices.api';
type InvoicePaymentHistoryProps = { invoiceId: string; payments: InvoicePayment[] };
const PAYMENT_HISTORY_HEADERS = ['สถานะ', 'วิธี / ยอด', 'สลิปประกอบ', 'ส่งหลักฐาน / ตรวจแล้ว', 'การตัดสินใจ'];
function getBrowserApiUrl() {
  return process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
}
function PaymentReviewOutcome({ payment }: { payment: InvoicePayment }) {
  if (payment.status === 'VERIFIED') {
    return (
      <div className="jobs-table__secondary" data-testid="invoice-payment-verified-outcome">
        เจ้าหน้าที่ตรวจสอบและยืนยันการชำระเงินแล้ว ใบแจ้งหนี้จึงเป็น PAID ผ่านการตรวจสอบของเจ้าหน้าที่เท่านั้น
      </div>
    );
  }
  if (payment.status === 'REJECTED') {
    return (
      <>
        <div className="jobs-table__secondary" data-testid="invoice-payment-rejection-reason">
          เหตุผลที่ปฏิเสธ: {payment.rejectionReason || 'ไม่ได้บันทึกเหตุผล'}
        </div>
        <div className="jobs-table__secondary" data-testid="invoice-payment-rejected-outcome">
          หลักฐานนี้ถูกปฏิเสธ ใบแจ้งหนี้ยังไม่ถือว่าชำระแล้ว
        </div>
      </>
    );
  }
  return null;
}

function PaymentReviewCell({ invoiceId, payment }: { invoiceId: string; payment: InvoicePayment }) {
  if (payment.status === 'PENDING_VERIFICATION') {
    return <InvoicePaymentReviewActions invoiceId={invoiceId} paymentId={payment.id} />;
  }
  if (payment.status === 'VERIFIED') return <span className="muted">ตรวจเสร็จแล้วโดยเจ้าหน้าที่</span>;
  if (payment.status === 'REJECTED') return <span className="muted">ปฏิเสธแล้วโดยเจ้าหน้าที่</span>;
  return <span className="muted">ไม่มีรายการที่รอตรวจ</span>;
}
export function InvoicePaymentHistory({ invoiceId, payments }: InvoicePaymentHistoryProps) {
  if (payments.length === 0) {
    return (
      <section className="card">
        <h2>ประวัติหลักฐานชำระเงิน</h2>
        <p className="muted">ยังไม่มีหลักฐานประกอบการชำระเงินสำหรับใบแจ้งหนี้นี้</p>
      </section>
    );
  }
  return (
    <section className="card jobs-table-card">
      <table className="jobs-table">
        <thead>
          <tr>
            {PAYMENT_HISTORY_HEADERS.map((heading) => (
              <th className="jobs-table__header" key={heading}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td className="jobs-table__cell">
                <span className={getPaymentStatusBadgeClass(payment.status)} title={payment.status}>
                  {getPaymentStatusLabel(payment.status)}
                </span>
                <PaymentReviewOutcome payment={payment} />
              </td>
              <td className="jobs-table__cell">
                <div title={payment.method}>{getPaymentMethodLabel(payment.method)}</div>
                <div className="jobs-table__secondary">{formatMoney(payment.amount)}</div>
                {payment.reference ? <div className="jobs-table__secondary">เลขอ้างอิง: {payment.reference}</div> : null}
              </td>
              <td className="jobs-table__cell">
                {payment.slipObjectKey ? (
                  <a className="button" href={`${getBrowserApiUrl()}/invoices/${invoiceId}/payments/${payment.id}/slip-file`} target="_blank" rel="noreferrer" data-testid="invoice-slip-view">
                    เปิดสลิป
                  </a>
                ) : (
                  <span className="muted">ไม่มีไฟล์สลิป</span>
                )}
              </td>
              <td className="jobs-table__cell">
                <div>ส่งหลักฐาน: {formatDateTime(payment.submittedAt)}</div>
                <div className="jobs-table__secondary">แจ้งชำระ: {formatDateTime(payment.paidAt)}</div>
                <div className="jobs-table__secondary">ตรวจแล้ว: {formatDateTime(payment.verifiedAt)}</div>
              </td>
              <td className="jobs-table__cell">
                <PaymentReviewCell invoiceId={invoiceId} payment={payment} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
