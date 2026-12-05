'use client';

// RTE: Lets authorized staff generate, copy, and revoke customer public payment links.
// Boundary: staff UI only; does not persist plaintext tokens, verify payments, upload slips, or call public file routes.
import { PaymentLinkMetadata } from './public-payment-link/PaymentLinkMetadata';
import { usePaymentLink } from './public-payment-link/use-payment-link';

type InvoicePublicPaymentLinkControlsProps = {
  invoiceId: string;
  disabled?: boolean;
};

export function InvoicePublicPaymentLinkControls(props: InvoicePublicPaymentLinkControlsProps) {
  return <PaymentLinkControls key={props.invoiceId} {...props} />;
}

function PaymentLinkControls({ invoiceId, disabled = false }: InvoicePublicPaymentLinkControlsProps) {
  const {
    metadata, freshPaymentUrl, isLoading, isMutating, message, error, copyState,
    handleGenerate, handleRevoke, handleCopy,
  } = usePaymentLink(invoiceId);
  const status = metadata?.status ?? 'NOT_CREATED';
  const canRevoke = status === 'ACTIVE' || status === 'EXPIRED';
  const generateLabel = status !== 'NOT_CREATED' ? 'สร้างลิงก์ใหม่' : 'สร้างลิงก์ชำระเงิน';

  return (
    <section className="card" data-testid="staff-payment-link-controls">
      <h2>ลิงก์ชำระเงินสำหรับลูกค้า</h2>
      <p className="muted">
        ใช้สำหรับส่งลิงก์หน้า `/pay` ให้ลูกค้าอัปโหลดสลิป หลักฐานที่ลูกค้าส่งยังเป็นสถานะรอตรวจสอบ และใบแจ้งหนี้จะเป็น
        PAID หลัง staff ยืนยันเท่านั้น
      </p>

      <PaymentLinkMetadata metadata={metadata} isLoading={isLoading} />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
        <button
          type="button"
          onClick={() => void handleGenerate()}
          disabled={disabled || isLoading || isMutating}
          data-testid="staff-payment-link-generate"
        >
          {isMutating ? 'กำลังดำเนินการ...' : generateLabel}
        </button>
        <button
          type="button"
          onClick={() => void handleRevoke()}
          disabled={disabled || isLoading || isMutating || !canRevoke}
          data-testid="staff-payment-link-revoke"
        >
          ยกเลิกลิงก์
        </button>
      </div>

      {freshPaymentUrl ? (
        <div style={{ display: 'grid', gap: 8, marginTop: 16 }}>
          <label>
            ลิงก์ใหม่ที่คัดลอกได้ครั้งนี้
            <input data-testid="staff-payment-link-url" type="text" value={freshPaymentUrl} readOnly />
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" onClick={() => void handleCopy()} data-testid="staff-payment-link-copy">
              คัดลอกลิงก์
            </button>
            {copyState === 'copied' ? <span className="muted">คัดลอกลิงก์แล้ว</span> : null}
            {copyState === 'failed' ? (
              <span style={{ color: '#a83232' }}>คัดลอกอัตโนมัติไม่ได้ กรุณาคัดลอกจากช่องลิงก์</span>
            ) : null}
          </div>
          <p className="muted">
            เพื่อความปลอดภัย ลิงก์แบบเต็มจะแสดงเฉพาะหลังสร้างหรือสร้างใหม่ครั้งนี้เท่านั้น
          </p>
        </div>
      ) : (
        <p className="muted" data-testid="staff-payment-link-metadata-only">
          เพื่อความปลอดภัย ระบบจะแสดงเฉพาะ metadata หลังโหลดหน้าใหม่ หากต้องการคัดลอกลิงก์เต็มให้สร้างลิงก์ใหม่
        </p>
      )}

      {message ? <p className="muted">{message}</p> : null}
      {error ? <p style={{ color: '#a83232' }}>{error}</p> : null}
    </section>
  );
}
