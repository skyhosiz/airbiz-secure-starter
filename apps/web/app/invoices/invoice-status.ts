// RTE: Maps invoice/payment statuses to existing badge styling and staff-facing labels.
// Boundary: pure display helpers only; must not fetch, mutate, or encode payment state rules.
export function getInvoiceStatusBadgeClass(status: string) {
  const statusClass =
    status === 'PAID'
      ? 'completed'
      : status === 'ISSUED'
        ? 'in-progress'
        : status === 'OVERDUE' || status === 'VOID'
          ? 'cancelled'
          : 'scheduled';

  return `status-badge status-badge--${statusClass}`;
}

export function getPaymentStatusBadgeClass(status: string) {
  const statusClass = status === 'VERIFIED' ? 'completed' : status === 'REJECTED' ? 'cancelled' : 'in-progress';

  return `status-badge status-badge--${statusClass}`;
}

export function formatMoney(value: string | number) {
  const amount = typeof value === 'number' ? value : Number(value);

  if (!Number.isFinite(amount)) {
    return '-';
  }

  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
  }).format(amount);
}

export function formatDateTime(value: string | null) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
