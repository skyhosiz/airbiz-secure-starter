import type { PublicPaymentLinkMetadata } from './types';
import { formatDateTime, formatMoney, paymentIntentStatusLabel, paymentIntentStatusNote, statusLabel } from './metadata-labels';

export function PaymentLinkMetadata({ metadata, isLoading }: {
  metadata: PublicPaymentLinkMetadata | null;
  isLoading: boolean;
}) {
  const status = metadata?.status ?? 'NOT_CREATED';
  const paymentIntent = metadata?.paymentIntent ?? null;
  const statusStyle = status === 'ACTIVE' ? { background: '#e7f7ed', color: '#17633a' }
    : status === 'REVOKED' || status === 'EXPIRED' ? { background: '#fff3d7', color: '#815500' }
      : { background: '#eef2f7', color: '#344054' };

  return (
    <>
      {isLoading ? (
        <p className="muted" data-testid="staff-payment-link-loading">
          กำลังโหลดสถานะลิงก์...
        </p>
      ) : (
        <div className="grid">
          <div>
            <dt className="muted">สถานะลิงก์</dt>
            <dd style={{ margin: 0 }}>
              <span
                data-testid="staff-payment-link-status"
                style={{
                  display: 'inline-flex',
                  borderRadius: 999,
                  padding: '4px 10px',
                  fontWeight: 700,
                  ...statusStyle,
                }}
              >
                {statusLabel(status)}
              </span>
            </dd>
          </div>
          <div>
            <dt className="muted">สร้างเมื่อ</dt>
            <dd style={{ margin: 0 }}>{formatDateTime(metadata?.createdAt ?? null)}</dd>
          </div>
          <div>
            <dt className="muted">หมดอายุ</dt>
            <dd style={{ margin: 0 }}>{formatDateTime(metadata?.expiresAt ?? null)}</dd>
          </div>
          <div>
            <dt className="muted">ยกเลิกเมื่อ</dt>
            <dd style={{ margin: 0 }}>{formatDateTime(metadata?.revokedAt ?? null)}</dd>
          </div>
        </div>
      )}

      {paymentIntent ? (
        <div
          className="grid"
          data-testid="staff-payment-intent-metadata"
          style={{ marginTop: 16, borderTop: '1px solid #d0d5dd', paddingTop: 16 }}
        >
          <div>
            <dt className="muted">เลขอ้างอิงการชำระเงิน</dt>
            <dd data-testid="staff-payment-intent-reference" style={{ margin: 0, fontWeight: 700 }}>
              {paymentIntent.reference}
            </dd>
          </div>
          <div>
            <dt className="muted">สถานะ Payment Intent</dt>
            <dd data-testid="staff-payment-intent-status" style={{ margin: 0 }}>
              {paymentIntentStatusLabel(paymentIntent.status)}
            </dd>
          </div>
          <div>
            <dt className="muted">ยอดที่คาดหวัง</dt>
            <dd style={{ margin: 0 }}>
              {formatMoney(paymentIntent.expectedAmount)} {paymentIntent.currency}
            </dd>
          </div>
          <div>
            <dt className="muted">หมดอายุการอ้างอิง</dt>
            <dd style={{ margin: 0 }}>{formatDateTime(paymentIntent.expiresAt)}</dd>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <p className="muted" data-testid="staff-payment-intent-note" style={{ marginBottom: 0 }}>
              {paymentIntentStatusNote(paymentIntent.status)}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
