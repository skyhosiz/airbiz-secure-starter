// RTE: Renders the staff-only confirmation step before manual payment verification.
// Boundary: UI guard only; does not call APIs or change payment state by itself.
type InvoicePaymentVerifyConfirmationProps = {
  disabled: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function InvoicePaymentVerifyConfirmation({ disabled, onConfirm, onCancel }: InvoicePaymentVerifyConfirmationProps) {
  return (
    <div data-testid="invoice-payment-verify-confirmation" style={{ display: 'grid', gap: 8 }}>
      <p className="muted" style={{ margin: 0 }}>
        Confirm only after checking the real-money receipt. This will mark the invoice PAID through the existing staff
        verify path.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" onClick={onConfirm} disabled={disabled} data-testid="invoice-payment-verify-confirm">
          Confirm verified payment
        </button>
        <button type="button" onClick={onCancel} disabled={disabled} data-testid="invoice-payment-verify-cancel">
          Cancel
        </button>
      </div>
    </div>
  );
}
