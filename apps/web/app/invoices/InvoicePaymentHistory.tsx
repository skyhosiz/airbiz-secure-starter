// RTE: Displays invoice payment evidence history and staff review outcomes.
// Boundary: display-only payment history; does not submit reviews or change payment state.
import { InvoicePaymentReviewActions } from './InvoicePaymentReviewActions';
import { formatDateTime, formatMoney, getPaymentStatusBadgeClass } from './invoice-status';
import { type InvoicePayment } from './invoices.api';
type InvoicePaymentHistoryProps = { invoiceId: string; payments: InvoicePayment[] };
const PAYMENT_HISTORY_HEADERS = ['Status', 'Method / amount', 'Slip proof', 'Submitted / verified', 'Review'];
function getBrowserApiUrl() {
  return process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
}

function PaymentReviewOutcome({ payment }: { payment: InvoicePayment }) {
  if (payment.status === 'VERIFIED') {
    return (
      <div className="jobs-table__secondary" data-testid="invoice-payment-verified-outcome">
        Staff manually verified this payment. The invoice became PAID through staff verification.
      </div>
    );
  }
  if (payment.status === 'REJECTED') {
    return (
      <>
        <div className="jobs-table__secondary" data-testid="invoice-payment-rejection-reason">
          Rejection reason: {payment.rejectionReason || 'No reason recorded'}
        </div>
        <div className="jobs-table__secondary" data-testid="invoice-payment-rejected-outcome">
          Payment evidence was rejected. The invoice remains unpaid/issued.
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
  if (payment.status === 'VERIFIED') return <span className="muted">Review completed by staff</span>;
  if (payment.status === 'REJECTED') return <span className="muted">Review rejected by staff</span>;
  return <span className="muted">No pending review</span>;
}
export function InvoicePaymentHistory({ invoiceId, payments }: InvoicePaymentHistoryProps) {
  if (payments.length === 0) {
    return (
      <section className="card">
        <h2>Payment history</h2>
        <p className="muted">No payment evidence has been submitted for this invoice yet.</p>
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
                <span className={getPaymentStatusBadgeClass(payment.status)}>{payment.status}</span>
                <PaymentReviewOutcome payment={payment} />
              </td>
              <td className="jobs-table__cell">
                <div>{payment.method}</div>
                <div className="jobs-table__secondary">{formatMoney(payment.amount)}</div>
                {payment.reference ? <div className="jobs-table__secondary">Ref: {payment.reference}</div> : null}
              </td>
              <td className="jobs-table__cell">
                {payment.slipObjectKey ? (
                  <a className="button" href={`${getBrowserApiUrl()}/invoices/${invoiceId}/payments/${payment.id}/slip-file`} target="_blank" rel="noreferrer" data-testid="invoice-slip-view">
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
                <PaymentReviewCell invoiceId={invoiceId} payment={payment} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
