// RTE: Shows Thai manual payment instructions for staff-visible invoices.
// Boundary: display-only guidance; does not render QR codes, store payment config, upload slips, or verify payments automatically.
import { formatDateTime, formatMoney } from './invoice-status';

type InvoicePaymentInstructionsProps = {
  invoiceNumber: string;
  total: string;
  dueAt: string | null;
  status: string;
};

export function InvoicePaymentInstructions({ invoiceNumber, total, dueAt, status }: InvoicePaymentInstructionsProps) {
  const isPaid = status === 'PAID';

  return (
    <section className="card" data-testid="thai-payment-instructions">
      <h2>ชำระผ่าน PromptPay หรือโอนธนาคาร</h2>
      {isPaid ? (
        <p className="muted">ใบแจ้งหนี้นี้ชำระเงินแล้ว</p>
      ) : (
        <>
          <dl className="grid">
            <div>
              <dt className="muted">ยอดที่ต้องชำระ</dt>
              <dd style={{ margin: 0 }}>{formatMoney(total)}</dd>
            </div>
            <div>
              <dt className="muted">เลขอ้างอิงการชำระเงิน</dt>
              <dd style={{ margin: 0 }}>{invoiceNumber}</dd>
            </div>
            {dueAt ? (
              <div>
                <dt className="muted">กำหนดชำระ</dt>
                <dd style={{ margin: 0 }}>{formatDateTime(dueAt)}</dd>
              </div>
            ) : null}
          </dl>
          <p className="muted">
            สามารถชำระผ่านแอปธนาคารไทย เช่น K PLUS, Krungthai NEXT, SCB EASY, Bangkok Bank หรือแอปธนาคารอื่นที่รองรับ
          </p>
          <ul style={{ marginBottom: 0, paddingLeft: '20px' }}>
            <li>กรุณาใส่เลขใบแจ้งหนี้เป็นหมายเหตุ หากแอปรองรับ</li>
            <li>หลังโอนแล้ว ให้ส่งหลักฐานสลิปให้ทีมงานตรวจสอบ</li>
            <li>ระบบนี้ยังไม่ตรวจสอบการชำระเงินอัตโนมัติ</li>
            <li>ใบแจ้งหนี้จะเป็น PAID หลังเจ้าหน้าที่ตรวจสอบและยืนยันเท่านั้น</li>
          </ul>
          <p className="muted">
            ช่องทางรับชำระเงินจริงยังต้องแจ้งลูกค้าตามขั้นตอนของทีมงาน ระบบนี้รับหลักฐานเพื่อรอตรวจสอบเท่านั้น
          </p>
        </>
      )}
    </section>
  );
}
