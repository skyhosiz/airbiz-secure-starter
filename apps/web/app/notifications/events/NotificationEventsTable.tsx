// RTE: Renders sanitized internal notification event metadata.
// Boundary: display-only table; no payloads, dedupe keys, forms, buttons, sending, retrying, or processing.
import { formatDateTime } from '../../invoices/invoice-status';
import type { NotificationEventRow } from './notification-events.api';

function getNotificationStatusBadgeClass(status: string) {
  const statusClass =
    status === 'PROCESSED'
      ? 'completed'
      : status === 'FAILED'
        ? 'cancelled'
        : status === 'CANCELLED'
          ? 'scheduled'
          : 'in-progress';

  return `status-badge status-badge--${statusClass}`;
}

function EventRows({ events }: { events: NotificationEventRow[] }) {
  return (
    <section className="card jobs-table-card">
      <table className="jobs-table">
        <thead>
          <tr>
            <th className="jobs-table__header">Event</th>
            <th className="jobs-table__header">Entity</th>
            <th className="jobs-table__header">Status</th>
            <th className="jobs-table__header">Created</th>
            <th className="jobs-table__header">Processed</th>
            <th className="jobs-table__header">Created by</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id} data-testid="notification-event-row">
              <td className="jobs-table__cell">
                <div>{event.type}</div>
                <div className="jobs-table__secondary">{event.id}</div>
              </td>
              <td className="jobs-table__cell">
                <div>{event.entityType}</div>
                <div className="jobs-table__secondary">{event.entityId}</div>
              </td>
              <td className="jobs-table__cell">
                <span className={getNotificationStatusBadgeClass(event.status)}>{event.status}</span>
                {event.errorMessage ? <div className="jobs-table__secondary">{event.errorMessage}</div> : null}
              </td>
              <td className="jobs-table__cell">
                <div>{formatDateTime(event.createdAt)}</div>
                <div className="jobs-table__secondary">Updated: {formatDateTime(event.updatedAt)}</div>
              </td>
              <td className="jobs-table__cell">{formatDateTime(event.processedAt)}</td>
              <td className="jobs-table__cell">{event.createdByUserId ?? '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function NotificationEventsTable({ events }: { events: NotificationEventRow[] }) {
  if (events.length === 0) {
    return (
      <section className="card" data-testid="notification-events-empty">
        <h2>ยังไม่มี notification event ในสาขานี้</h2>
        <p className="muted">เมื่อระบบสร้าง internal event metadata รายการล่าสุดจะแสดงที่นี่</p>
      </section>
    );
  }

  return <EventRows events={events} />;
}
