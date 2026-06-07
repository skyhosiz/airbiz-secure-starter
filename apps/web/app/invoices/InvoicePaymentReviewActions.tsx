'use client';

// RTE: Lets authorized staff verify or reject pending manual invoice payments.
// Boundary: payment review actions only; does not change auth, upload files, call banks, or send branch scope.
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { InvoicePaymentDecisionNote } from './InvoicePaymentDecisionNote';
import { InvoicePaymentReviewResultMessage } from './InvoicePaymentReviewResultMessage';
import { InvoicePaymentVerifyConfirmation } from './InvoicePaymentVerifyConfirmation';
import { getPaymentReviewApiUrl } from './invoice-payment-review-api-url';

type InvoicePaymentReviewActionsProps = { invoiceId: string; paymentId: string };

export function InvoicePaymentReviewActions({ invoiceId, paymentId }: InvoicePaymentReviewActionsProps) {
  const router = useRouter();
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmingVerify, setIsConfirmingVerify] = useState(false);
  const [message, setMessage] = useState<'verify' | 'reject' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submitReview(action: 'verify' | 'reject') {
    setIsConfirmingVerify(false);
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const apiUrl = getPaymentReviewApiUrl();
      const response = await fetch(`${apiUrl}/invoices/${invoiceId}/payments/${paymentId}/${action}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: action === 'reject' ? JSON.stringify({ rejectionReason }) : undefined,
      });
      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'อัปเดตสถานะการชำระเงินไม่สำเร็จ');
      }

      setMessage(action);
      setRejectionReason('');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'อัปเดตสถานะการชำระเงินไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleReject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitReview('reject');
  }

  function handleVerifyStart() {
    setMessage(null);
    setError(null);
    setIsConfirmingVerify(true);
  }

  return (
    <div style={{ display: 'grid', gap: 10, minWidth: 220 }}>
      <InvoicePaymentDecisionNote />
      {isConfirmingVerify ? (
        <InvoicePaymentVerifyConfirmation
          disabled={isSubmitting}
          onCancel={() => setIsConfirmingVerify(false)}
          onConfirm={() => void submitReview('verify')}
        />
      ) : (
        <button type="button" onClick={handleVerifyStart} disabled={isSubmitting} data-testid="invoice-payment-verify">
          ยืนยันการชำระเงิน
        </button>
      )}
      <form onSubmit={handleReject} style={{ display: 'grid', gap: 8 }}>
        <label>
          เหตุผลที่ปฏิเสธ
          <input
            name="rejectionReason"
            type="text"
            value={rejectionReason}
            onChange={(event) => setRejectionReason(event.target.value)}
            disabled={isSubmitting}
            required
          />
        </label>
        <button type="submit" disabled={isSubmitting || !rejectionReason.trim()} data-testid="invoice-payment-reject">
          ปฏิเสธหลักฐาน
        </button>
      </form>
      {message ? <InvoicePaymentReviewResultMessage action={message} /> : null}
      {error ? <p style={{ color: '#a83232' }}>{error}</p> : null}
    </div>
  );
}
