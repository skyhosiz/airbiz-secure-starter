// RTE: Explains the public slip upload payment trust boundary.
// Boundary: display-only copy; does not upload files, verify payments, or mark invoices paid.
export function PublicPaymentEvidenceNote() {
  return (
    <p className="muted" data-testid="public-payment-evidence-note" style={{ borderLeft: '4px solid #f2b84b', paddingLeft: 12 }}>
      <strong>รอตรวจสอบโดยทีมงาน</strong> สลิปที่อัปโหลดเป็นหลักฐานประกอบการตรวจสอบเท่านั้น
      ใบแจ้งหนี้จะยังไม่ถือว่าชำระแล้วจนกว่าเจ้าหน้าที่จะตรวจสอบและยืนยัน
    </p>
  );
}
