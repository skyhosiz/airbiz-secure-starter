// RTE: Explains staff manual payment decision boundaries.
// Boundary: display-only copy; does not call review APIs or change payment state.
export function InvoicePaymentDecisionNote() {
  return (
    <p className="muted" data-testid="invoice-payment-decision-note" style={{ margin: 0 }}>
      กดยืนยันเฉพาะหลังตรวจรายการเงินจริงแล้วเท่านั้น การปฏิเสธจะคงใบแจ้งหนี้ไว้ยังไม่ถือว่าชำระ
      สลิปและเลขอ้างอิงเป็นหลักฐานประกอบการตรวจสอบเท่านั้น
    </p>
  );
}
