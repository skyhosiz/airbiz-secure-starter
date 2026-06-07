'use client';

// RTE: Lets customers submit payment slip evidence from a public invoice payment link.
// Boundary: public upload only; does not verify payment, view slips, send staff cookies, or mark invoices paid.
import { FormEvent, useState } from 'react';
import { formatMoney } from '../../invoices/invoice-status';
import { PublicPaymentEvidenceNote } from './PublicPaymentEvidenceNote';

const MAX_SLIP_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_SLIP_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

type PublicPaymentSlipFormProps = {
  token: string;
  amount: string;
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

function getUploadErrorMessage(status: number, fallback: string) {
  if (status === 404) {
    return 'ลิงก์ชำระเงินไม่พร้อมใช้งานหรือหมดอายุแล้ว';
  }

  if (status === 400 || status === 413) {
    return fallback || 'ข้อมูลหลักฐานการชำระเงินไม่ถูกต้อง กรุณาตรวจสอบไฟล์และยอดชำระ';
  }

  return 'ยังส่งหลักฐานไม่ได้ กรุณาลองใหม่อีกครั้ง';
}

export function PublicPaymentSlipForm({ token, amount, disabled = false }: PublicPaymentSlipFormProps) {
  const [method, setMethod] = useState<'PROMPTPAY' | 'TRANSFER'>('PROMPTPAY');
  const [reference, setReference] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    const form = event.currentTarget;
    const fileInput = form.elements.namedItem('slip') as HTMLInputElement | null;
    const slip = fileInput?.files?.[0];

    if (!slip) {
      setError('กรุณาเลือกรูปสลิปการชำระเงิน');
      setIsSubmitting(false);
      return;
    }

    if (!ALLOWED_SLIP_TYPES.has(slip.type)) {
      setError('รองรับเฉพาะไฟล์รูปภาพ JPEG, PNG หรือ WebP');
      setIsSubmitting(false);
      return;
    }

    if (slip.size > MAX_SLIP_SIZE_BYTES) {
      setError('ไฟล์สลิปต้องมีขนาดไม่เกิน 5 MB');
      setIsSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.set('amount', amount);
    formData.set('method', method);
    formData.set('slip', slip);

    if (reference.trim()) {
      formData.set('reference', reference.trim());
    }

    try {
      const response = await fetch(`${getApiUrl()}/public/invoices/${encodeURIComponent(token)}/payment-slips/upload`, {
        method: 'POST',
        credentials: 'omit',
        body: formData,
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(getUploadErrorMessage(response.status, responseMessage));
      }

      form.reset();
      setMethod('PROMPTPAY');
      setReference('');
      setMessage('ส่งหลักฐานแล้ว ใบแจ้งหนี้ยังรอตรวจสอบโดยทีมงานก่อนยืนยันการชำระเงิน');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'ยังส่งหลักฐานไม่ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card" data-testid="public-slip-upload-card">
      <h2>ส่งหลักฐานการชำระเงิน</h2>
      <p className="muted">
        ยอดตามใบแจ้งหนี้คือ {formatMoney(amount)} หลังส่งสลิปแล้ว ทีมงานจะตรวจสอบรายการด้วยตนเองก่อนปรับสถานะเป็นชำระแล้ว
      </p>
      <PublicPaymentEvidenceNote />
      <form className="grid" onSubmit={handleSubmit} data-testid="public-slip-form">
        <input type="hidden" name="amount" value={amount} />
        <label>
          วิธีชำระเงิน
          <select
            name="method"
            value={method}
            onChange={(event) => setMethod(event.target.value as 'PROMPTPAY' | 'TRANSFER')}
            disabled={disabled || isSubmitting}
          >
            <option value="PROMPTPAY">PromptPay</option>
            <option value="TRANSFER">โอนธนาคาร</option>
          </select>
        </label>
        <label>
          รูปสลิปการชำระเงิน
          <input
            name="slip"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={disabled || isSubmitting}
            data-testid="public-slip-file-input"
            required
          />
        </label>
        <label>
          เลขอ้างอิงจากธนาคาร (ถ้ามี)
          <input
            name="reference"
            type="text"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            disabled={disabled || isSubmitting}
            placeholder="เช่น เลขรายการโอน"
          />
        </label>
        <div>
          <button type="submit" disabled={disabled || isSubmitting} data-testid="public-slip-submit">
            {isSubmitting ? 'กำลังส่งหลักฐาน' : 'ส่งหลักฐานให้ตรวจสอบ'}
          </button>
        </div>
      </form>
      {message ? (
        <p className="muted" data-testid="public-slip-success">
          {message}
        </p>
      ) : null}
      {error ? (
        <p style={{ color: '#a83232' }} data-testid="public-slip-error">
          {error}
        </p>
      ) : null}
    </section>
  );
}
