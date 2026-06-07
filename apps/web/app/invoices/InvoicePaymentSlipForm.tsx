'use client';

// RTE: Uploads a manual payment slip image for a staff-visible invoice.
// Boundary: staff proof upload only; does not render QR codes, run OCR, verify payment, or send branch scope.
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getPaymentMethodLabel } from './invoice-status';

type InvoicePaymentSlipFormProps = {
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

export function InvoicePaymentSlipForm({ invoiceId, disabled = false }: InvoicePaymentSlipFormProps) {
  const router = useRouter();
  const [amount, setAmount] = useState('');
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
    const formData = new FormData(form);
    formData.set('amount', amount);
    formData.set('method', method);

    if (!reference.trim()) {
      formData.delete('reference');
    }

    try {
      const response = await fetch(`${getApiUrl()}/invoices/${invoiceId}/payment-slips/upload`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'บันทึกหลักฐานการชำระเงินไม่สำเร็จ');
      }

      form.reset();
      setAmount('');
      setMethod('PROMPTPAY');
      setReference('');
      setMessage('บันทึกหลักฐานแล้ว รายการอยู่ระหว่างรอเจ้าหน้าที่ตรวจสอบ');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'บันทึกหลักฐานการชำระเงินไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h2>บันทึกหลักฐานประกอบการชำระเงิน</h2>
      <p className="muted">
        ใช้สลิปเป็นหลักฐานประกอบให้ทีมตรวจสอบด้วยตนเอง ไม่ใช่การยืนยันว่าเงินเข้าแล้ว ระบบนี้ยังไม่มี OCR หรือการยืนยันอัตโนมัติ
      </p>
      <form className="grid" onSubmit={handleSubmit}>
        <label>
          ยอดที่แจ้งชำระ
          <input
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            disabled={disabled || isSubmitting}
            required
          />
        </label>
        <label>
          วิธีชำระเงิน
          <select
            name="method"
            value={method}
            onChange={(event) => setMethod(event.target.value as 'PROMPTPAY' | 'TRANSFER')}
            disabled={disabled || isSubmitting}
          >
            <option value="PROMPTPAY">{getPaymentMethodLabel('PROMPTPAY')}</option>
            <option value="TRANSFER">{getPaymentMethodLabel('TRANSFER')}</option>
          </select>
        </label>
        <label>
          รูปสลิปประกอบการตรวจสอบ
          <input
            name="slip"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={disabled || isSubmitting}
            data-testid="invoice-slip-file-input"
            required
          />
        </label>
        <label>
          เลขอ้างอิงหรือบันทึกของเจ้าหน้าที่
          <input
            name="reference"
            type="text"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            disabled={disabled || isSubmitting}
            placeholder="เช่น เลขรายการโอนหรือบันทึกภายใน"
          />
        </label>
        <div>
          <button type="submit" disabled={disabled || isSubmitting} data-testid="invoice-slip-submit">
            บันทึกหลักฐานให้รอตรวจสอบ
          </button>
        </div>
      </form>
      {message ? <p className="muted">{message}</p> : null}
      {error ? <p style={{ color: '#a83232' }}>{error}</p> : null}
    </section>
  );
}
