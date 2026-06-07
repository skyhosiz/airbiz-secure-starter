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
        ยืนยันเฉพาะหลังตรวจรายการเงินจริงแล้วเท่านั้น ขั้นตอนนี้จะเปลี่ยนใบแจ้งหนี้เป็น PAID ผ่านเส้นทางเจ้าหน้าที่เดิม
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" onClick={onConfirm} disabled={disabled} data-testid="invoice-payment-verify-confirm">
          ยืนยันว่าตรวจเงินจริงแล้ว
        </button>
        <button type="button" onClick={onCancel} disabled={disabled} data-testid="invoice-payment-verify-cancel">
          ยกเลิก
        </button>
      </div>
    </div>
  );
}
