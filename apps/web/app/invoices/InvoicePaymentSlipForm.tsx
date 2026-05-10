'use client';

// RTE: Submits manual payment slip metadata for a staff-visible invoice.
// Boundary: object-key metadata only; does not upload files, render QR codes, run OCR, or send branch scope.
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type InvoicePaymentSlipFormProps = {
  invoiceId: string;
  disabled?: boolean;
};

export function InvoicePaymentSlipForm({ invoiceId, disabled = false }: InvoicePaymentSlipFormProps) {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'PROMPTPAY' | 'TRANSFER'>('PROMPTPAY');
  const [slipObjectKey, setSlipObjectKey] = useState('');
  const [reference, setReference] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const response = await fetch(`${apiUrl}/invoices/${invoiceId}/payment-slips`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          method,
          slipObjectKey,
          reference: reference.trim() || undefined,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'บันทึกหลักฐานการชำระเงินไม่สำเร็จ');
      }

      setAmount('');
      setSlipObjectKey('');
      setReference('');
      setMessage('บันทึกหลักฐานเป็นสถานะรอตรวจสอบแล้ว');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'บันทึกหลักฐานการชำระเงินไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h2>ส่งหลักฐานการชำระเงิน</h2>
      <p className="muted">
        กรอก object key หรือ metadata ของสลิปที่ถูกเก็บไว้แล้ว ฟอร์มนี้ยังไม่ใช่ระบบอัปโหลดไฟล์และยังไม่มี OCR
      </p>
      <form className="grid" onSubmit={handleSubmit}>
        <label>
          Amount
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
          Method
          <select
            name="method"
            value={method}
            onChange={(event) => setMethod(event.target.value as 'PROMPTPAY' | 'TRANSFER')}
            disabled={disabled || isSubmitting}
          >
            <option value="PROMPTPAY">PROMPTPAY</option>
            <option value="TRANSFER">TRANSFER</option>
          </select>
        </label>
        <label>
          Slip object key / metadata
          <input
            name="slipObjectKey"
            type="text"
            value={slipObjectKey}
            onChange={(event) => setSlipObjectKey(event.target.value)}
            disabled={disabled || isSubmitting}
            placeholder="payment-slips/branch/invoice/slip.jpg"
            required
          />
        </label>
        <label>
          Reference
          <input
            name="reference"
            type="text"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            disabled={disabled || isSubmitting}
            placeholder="bank reference or staff note"
          />
        </label>
        <div>
          <button type="submit" disabled={disabled || isSubmitting} data-testid="invoice-slip-submit">
            Save payment proof
          </button>
        </div>
      </form>
      {message ? <p className="muted">{message}</p> : null}
      {error ? <p style={{ color: '#a83232' }}>{error}</p> : null}
    </section>
  );
}
