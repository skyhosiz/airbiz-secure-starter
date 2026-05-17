// RTE: Explains staff manual payment decision boundaries.
// Boundary: display-only copy; does not call review APIs or change payment state.
export function InvoicePaymentDecisionNote() {
  return (
    <p className="muted" data-testid="invoice-payment-decision-note" style={{ margin: 0 }}>
      Verify only after checking real-money receipt. Reject keeps the invoice unpaid/issued. Slip and reference are supporting evidence only.
    </p>
  );
}
