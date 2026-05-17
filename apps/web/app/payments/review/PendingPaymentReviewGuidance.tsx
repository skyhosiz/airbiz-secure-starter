// RTE: Explains how staff should use the pending payment review queue.
// Boundary: display-only guidance; payment decisions stay in invoice detail.
export function PendingPaymentReviewGuidance() {
  return (
    <section className="card" data-testid="pending-payment-review-guidance">
      <h2>แนวทางตรวจคิวหลักฐาน</h2>
      <ul>
        <li>คิวนี้แสดงหลักฐานการชำระเงินที่รอพนักงานตรวจสอบเท่านั้น</li>
        <li>ให้เปิดใบแจ้งหนี้เพื่อตรวจสลิป เลขอ้างอิง และยอดเงินก่อนตัดสินใจ</li>
        <li>การยืนยันหรือปฏิเสธทำในหน้าใบแจ้งหนี้ ไม่ใช่ในคิวนี้</li>
        <li>รายการที่ยืนยันหรือปฏิเสธแล้วจะออกจากคิว pending review</li>
      </ul>
    </section>
  );
}
