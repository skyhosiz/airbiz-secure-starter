// RTE: Explains the next safe staff action for invoice/payment states.
// Boundary: display-only; does not create invoices, upload slips, verify payments, or call external payment services.
import type { InvoicePayment, StaffPaymentIntent } from './invoices.api';

type InvoiceOperationalNextActionProps = {
  status: string;
  payments: InvoicePayment[];
  paymentIntents: StaffPaymentIntent[];
};

function hasPaymentStatus(payments: InvoicePayment[], status: InvoicePayment['status']) {
  return payments.some((payment) => payment.status === status);
}

function StateGuidance({ status, payments }: { status: string; payments: InvoicePayment[] }) {
  const hasPendingEvidence = hasPaymentStatus(payments, 'PENDING_VERIFICATION');
  const hasRejectedEvidence = hasPaymentStatus(payments, 'REJECTED');

  if (status === 'PAID') {
    return (
      <>
        <p className="muted">ใบแจ้งหนี้นี้เป็น PAID แล้ว</p>
        <p className="muted">PAID มาจากการกดยืนยันโดยเจ้าหน้าที่เท่านั้น หลังตรวจรายการเงินจริงแล้ว</p>
      </>
    );
  }

  if (hasPendingEvidence) {
    return (
      <>
        <p className="muted">มีหลักฐานการชำระเงินที่รอการตรวจสอบ</p>
        <p className="muted">
          ตรวจสลิป เลขอ้างอิง และยอดเงินในประวัติหลักฐานชำระเงิน แล้วใช้ปุ่มยืนยันหรือปฏิเสธเดิมในหน้านี้
        </p>
        <p className="muted">หลักฐานที่รอตรวจยังไม่ใช่การยืนยันว่าเงินเข้าแล้ว และยังไม่ทำให้ใบแจ้งหนี้เป็น PAID</p>
      </>
    );
  }

  if (hasRejectedEvidence) {
    return (
      <>
        <p className="muted">มีหลักฐานที่ถูก Reject แล้ว</p>
        <p className="muted">หลักฐานที่ถูกปฏิเสธไม่ทำให้ใบแจ้งหนี้เป็น PAID</p>
        <p className="muted">ใบแจ้งหนี้ยังไม่ถือว่าชำระแล้วจนกว่าจะมีหลักฐานที่เจ้าหน้าที่ยืนยันแล้ว</p>
      </>
    );
  }

  if (status === 'ISSUED') {
    return (
      <>
        <p className="muted">ใบแจ้งหนี้นี้ออกแล้ว แต่ยังไม่เป็น PAID</p>
        <p className="muted">รอลูกค้าชำระเงินหรือส่งหลักฐานการชำระเงินเข้ามาให้เจ้าหน้าที่ตรวจสอบ</p>
      </>
    );
  }

  return <p className="muted">ตรวจสถานะใบแจ้งหนี้และหลักฐานการชำระเงินก่อนดำเนินการต่อ</p>;
}

export function InvoiceOperationalNextAction({
  status,
  payments,
  paymentIntents,
}: InvoiceOperationalNextActionProps) {
  const hasPaymentIntent = paymentIntents.length > 0;

  return (
    <section className="card" data-testid="invoice-operational-next-action">
      <h2>ขั้นตอนปฏิบัติการถัดไป</h2>
      <StateGuidance status={status} payments={payments} />
      <p className="muted">สถานะใบแจ้งหนี้และการชำระเงินแยกจากสถานะงาน COMPLETED</p>
      <p className="muted">
        สลิป เลขอ้างอิง และ Payment Intent เป็นหลักฐานหรือ metadata เท่านั้น
        {hasPaymentIntent ? ' ไม่ใช่หลักฐานว่าเงินเข้าแล้ว' : ''}
      </p>
      <p className="muted">ไม่มีการทำ PAID อัตโนมัติ ไม่มีการยืนยันจากธนาคาร ผู้ให้บริการรับชำระเงิน หรือ OCR</p>
    </section>
  );
}
