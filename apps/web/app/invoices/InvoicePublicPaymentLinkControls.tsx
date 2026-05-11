'use client';

// RTE: Lets authorized staff generate, copy, and revoke customer public payment links.
// Boundary: staff UI only; does not persist plaintext tokens, verify payments, upload slips, or call public file routes.
import { useEffect, useMemo, useState } from 'react';

type PublicPaymentLinkStatus = 'NOT_CREATED' | 'ACTIVE' | 'EXPIRED' | 'REVOKED';
type PaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

type PublicPaymentIntentMetadata = {
  status: PaymentIntentStatus;
  reference: string;
  expectedAmount: string;
  currency: string;
  expiresAt: string;
};

type PublicPaymentLinkMetadata = {
  enabled: boolean;
  status: PublicPaymentLinkStatus;
  createdAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  paymentIntent?: PublicPaymentIntentMetadata | null;
};

type PublicPaymentLinkGenerateResponse = {
  token: string;
  publicPath: string;
  publicUrl: string | null;
  expiresAt: string;
};

type InvoicePublicPaymentLinkControlsProps = {
  invoiceId: string;
  disabled?: boolean;
};

function getApiUrl() {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (configuredApiUrl) {
    if (typeof window !== 'undefined') {
      try {
        const parsedApiUrl = new URL(configuredApiUrl);
        const browserHost = window.location.hostname;
        const apiHost = parsedApiUrl.hostname;
        const localhostMismatch =
          (apiHost === 'localhost' && browserHost === '127.0.0.1') ||
          (apiHost === '127.0.0.1' && browserHost === 'localhost');

        if (localhostMismatch) {
          parsedApiUrl.hostname = browserHost;
          return parsedApiUrl.toString().replace(/\/$/, '');
        }
      } catch {
        // Keep configured URL when parsing fails.
      }
    }

    return configuredApiUrl;
  }

  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }

  return 'http://localhost:4000';
}

function formatDateTime(value: string | null) {
  if (!value) {
    return '-';
  }

  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function formatMoney(value: string) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return value;
  }

  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(parsedValue);
}

function statusLabel(status: PublicPaymentLinkStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'เปิดใช้งาน';
    case 'EXPIRED':
      return 'หมดอายุ';
    case 'REVOKED':
      return 'ยกเลิกแล้ว';
    case 'NOT_CREATED':
    default:
      return 'ยังไม่มีลิงก์';
  }
}

function paymentIntentStatusLabel(status: PaymentIntentStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'ACTIVE';
    case 'EXPIRED':
      return 'EXPIRED';
    case 'CANCELLED':
      return 'CANCELLED';
    default:
      return status;
  }
}

function paymentIntentStatusNote(status: PaymentIntentStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'เลขอ้างอิงที่คาดหวังสำหรับการชำระเงิน ไม่ใช่หลักฐานว่าเงินเข้าแล้ว';
    case 'EXPIRED':
      return 'ช่วงเวลาที่คาดว่าจะชำระหมดอายุ ไม่ได้แปลว่าชำระล้มเหลว';
    case 'CANCELLED':
      return 'ลิงก์/คำขอชำระเงินถูกยกเลิก ไม่ใช่การปฏิเสธสลิป';
    default:
      return '';
  }
}

function buildFreshPaymentUrl(response: PublicPaymentLinkGenerateResponse) {
  if (response.publicUrl) {
    return response.publicUrl;
  }

  if (typeof window !== 'undefined') {
    return `${window.location.origin}${response.publicPath}`;
  }

  return response.publicPath;
}

async function readJsonResponse<T>(response: Response, fallbackMessage: string) {
  const result = (await response.json().catch(() => null)) as T | { message?: string | string[] } | null;

  if (!response.ok) {
    const responseMessage =
      result && typeof result === 'object' && 'message' in result
        ? Array.isArray(result.message)
          ? result.message.join(', ')
          : result.message
        : null;
    throw new Error(responseMessage || fallbackMessage);
  }

  return result as T;
}

export function InvoicePublicPaymentLinkControls({ invoiceId, disabled = false }: InvoicePublicPaymentLinkControlsProps) {
  const [metadata, setMetadata] = useState<PublicPaymentLinkMetadata | null>(null);
  const [freshPaymentUrl, setFreshPaymentUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const status = metadata?.status ?? 'NOT_CREATED';
  const hasExistingLink = status !== 'NOT_CREATED';
  const canRevoke = status === 'ACTIVE' || status === 'EXPIRED';
  const generateLabel = hasExistingLink ? 'สร้างลิงก์ใหม่' : 'สร้างลิงก์ชำระเงิน';
  const paymentIntent = metadata?.paymentIntent ?? null;

  const statusStyle = useMemo(() => {
    if (status === 'ACTIVE') {
      return { background: '#e7f7ed', color: '#17633a' };
    }

    if (status === 'REVOKED' || status === 'EXPIRED') {
      return { background: '#fff3d7', color: '#815500' };
    }

    return { background: '#eef2f7', color: '#344054' };
  }, [status]);

  async function loadMetadata(options?: { keepFreshLink?: boolean }) {
    setIsLoading(true);
    setError(null);

    if (!options?.keepFreshLink) {
      setFreshPaymentUrl(null);
      setCopyState('idle');
    }

    try {
      const response = await fetch(`${getApiUrl()}/invoices/${invoiceId}/public-payment-link`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });
      const result = await readJsonResponse<PublicPaymentLinkMetadata>(response, 'โหลดสถานะลิงก์ไม่สำเร็จ');
      setMetadata(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'โหลดสถานะลิงก์ไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadMetadata();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoiceId]);

  async function handleGenerate() {
    if (
      hasExistingLink &&
      !window.confirm('สร้างลิงก์ใหม่จะทำให้ลิงก์เดิมใช้งานไม่ได้ ต้องการดำเนินการต่อหรือไม่?')
    ) {
      return;
    }

    setIsMutating(true);
    setError(null);
    setMessage(null);
    setCopyState('idle');

    try {
      const response = await fetch(`${getApiUrl()}/invoices/${invoiceId}/public-payment-link`, {
        method: 'POST',
        credentials: 'include',
      });
      const result = await readJsonResponse<PublicPaymentLinkGenerateResponse>(response, 'สร้างลิงก์ชำระเงินไม่สำเร็จ');

      setFreshPaymentUrl(buildFreshPaymentUrl(result));
      setMessage('สร้างลิงก์ใหม่แล้ว คัดลอกลิงก์นี้ทันทีหากต้องการส่งให้ลูกค้า');
      await loadMetadata({ keepFreshLink: true });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'สร้างลิงก์ชำระเงินไม่สำเร็จ');
    } finally {
      setIsMutating(false);
    }
  }

  async function handleCopy() {
    if (!freshPaymentUrl) {
      return;
    }

    try {
      await navigator.clipboard.writeText(freshPaymentUrl);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2500);
    } catch {
      setCopyState('failed');
    }
  }

  async function handleRevoke() {
    if (!window.confirm('ยกเลิกลิงก์นี้หรือไม่? ลูกค้าจะเปิดลิงก์นี้ไม่ได้หลังยกเลิก')) {
      return;
    }

    setIsMutating(true);
    setError(null);
    setMessage(null);
    setFreshPaymentUrl(null);
    setCopyState('idle');

    try {
      const response = await fetch(`${getApiUrl()}/invoices/${invoiceId}/public-payment-link/revoke`, {
        method: 'PATCH',
        credentials: 'include',
      });
      await readJsonResponse<Record<string, unknown>>(response, 'ยกเลิกลิงก์ไม่สำเร็จ');
      setMessage('ยกเลิกลิงก์ชำระเงินแล้ว');
      await loadMetadata();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'ยกเลิกลิงก์ไม่สำเร็จ');
    } finally {
      setIsMutating(false);
    }
  }

  return (
    <section className="card" data-testid="staff-payment-link-controls">
      <h2>ลิงก์ชำระเงินสำหรับลูกค้า</h2>
      <p className="muted">
        ใช้สำหรับส่งลิงก์หน้า `/pay` ให้ลูกค้าอัปโหลดสลิป หลักฐานที่ลูกค้าส่งยังเป็นสถานะรอตรวจสอบ และใบแจ้งหนี้จะเป็น
        PAID หลัง staff ยืนยันเท่านั้น
      </p>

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
