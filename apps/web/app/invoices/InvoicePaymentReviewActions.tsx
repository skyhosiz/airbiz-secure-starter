'use client';

// RTE: Lets authorized staff verify or reject pending manual invoice payments.
// Boundary: payment review actions only; does not change auth, upload files, call banks, or send branch scope.
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { InvoicePaymentDecisionNote } from './InvoicePaymentDecisionNote';

type InvoicePaymentReviewActionsProps = {
  invoiceId: string;
  paymentId: string;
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

export function InvoicePaymentReviewActions({ invoiceId, paymentId }: InvoicePaymentReviewActionsProps) {
  const router = useRouter();
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submitReview(action: 'verify' | 'reject') {
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const apiUrl = getApiUrl();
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

      setMessage(action === 'verify' ? 'ยืนยันการชำระเงินแล้ว' : 'ปฏิเสธหลักฐานการชำระเงินแล้ว');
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

  return (
    <div style={{ display: 'grid', gap: 10, minWidth: 220 }}>
      <InvoicePaymentDecisionNote />
      <button type="button" onClick={() => void submitReview('verify')} disabled={isSubmitting} data-testid="invoice-payment-verify">
        Verify payment
      </button>
      <form onSubmit={handleReject} style={{ display: 'grid', gap: 8 }}>
        <label>
          Rejection reason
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
          Reject payment
        </button>
      </form>
      {message ? <p className="muted">{message}</p> : null}
      {error ? <p style={{ color: '#a83232' }}>{error}</p> : null}
    </div>
  );
}
