// RTE: Shows staff what to do after a manual payment review action succeeds.
// Boundary: display-only result guidance; does not alter payment decisions.
type InvoicePaymentReviewResultMessageProps = {
  action: 'verify' | 'reject';
};

export function InvoicePaymentReviewResultMessage({ action }: InvoicePaymentReviewResultMessageProps) {
  const message =
    action === 'verify'
      ? 'ยืนยันการชำระเงินแล้ว ใบแจ้งหนี้ถูกทำเครื่องหมาย PAID ผ่านการตรวจสอบของเจ้าหน้าที่ กลับไปคิวตรวจเพื่อดูรายการที่เหลือได้'
      : 'ปฏิเสธหลักฐานประกอบการชำระเงินแล้ว ใบแจ้งหนี้ยังไม่ถือว่าชำระแล้ว กลับไปคิวตรวจเพื่อดูรายการที่เหลือได้';

  return (
    <p className="muted" data-testid="invoice-payment-review-result">
      {message}
    </p>
  );
}
