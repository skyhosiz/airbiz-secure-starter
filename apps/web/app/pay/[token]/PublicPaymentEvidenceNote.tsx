// RTE: Explains the public slip upload payment trust boundary.
// Boundary: display-only copy; does not upload files, verify payments, or mark invoices paid.
export function PublicPaymentEvidenceNote() {
  return (
    <p className="muted" data-testid="public-payment-evidence-note" style={{ borderLeft: '4px solid #f2b84b', paddingLeft: 12 }}>
      <strong>Payment review required.</strong> Uploaded slip is evidence only. The invoice is not PAID until staff verifies the payment.
    </p>
  );
}
