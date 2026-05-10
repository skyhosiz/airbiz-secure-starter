'use client';

// RTE: Lets owner/admin staff create an invoice from an existing branch-scoped job.
// Boundary: client form only; does not create jobs, send branch scope, render QR codes, upload slips, or issue receipts.
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createInvoice } from './create-invoice-api';

type CreateInvoiceFromJobFormProps = {
  jobId: string;
};

export function CreateInvoiceFromJobForm({ jobId }: CreateInvoiceFromJobFormProps) {
  const router = useRouter();
  const [subtotal, setSubtotal] = useState('');
  const [taxAmount, setTaxAmount] = useState('0');
  const [dueAt, setDueAt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const invoice = await createInvoice({
        jobId,
        subtotal: Number(subtotal),
        taxAmount: Number(taxAmount || 0),
        dueAt: dueAt || undefined,
      });

      router.push(`/invoices/${invoice.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Invoice could not be created.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="grid" onSubmit={handleSubmit} data-testid="create-invoice-form">
      <label>
        Subtotal
        <input
          name="subtotal"
          type="number"
          min="0.01"
          step="0.01"
          value={subtotal}
          onChange={(event) => setSubtotal(event.target.value)}
          disabled={isSubmitting}
          required
        />
      </label>
      <label>
        Tax
        <input
          name="taxAmount"
          type="number"
          min="0"
          step="0.01"
          value={taxAmount}
          onChange={(event) => setTaxAmount(event.target.value)}
          disabled={isSubmitting}
          required
        />
      </label>
      <label>
        Due date
        <input
          name="dueAt"
          type="date"
          value={dueAt}
          onChange={(event) => setDueAt(event.target.value)}
          disabled={isSubmitting}
        />
      </label>
      <div>
        <button type="submit" disabled={isSubmitting} data-testid="create-invoice-submit">
          Create invoice
        </button>
      </div>
      {error ? <p style={{ color: '#a83232' }}>{error}</p> : null}
    </form>
  );
}
