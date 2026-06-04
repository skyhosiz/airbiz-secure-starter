// RTE: Renders the OWNER/ADMIN read-only notification events metadata page.
// Boundary: protected SSR page only; no send, retry, process, status mutation, LINE, payment, invoice, or job changes.
import { redirect } from 'next/navigation';
import { AppShell } from '../../../components/AppShell';
import { getCurrentAuthIdentity } from '../../auth/session';
import { NotificationEventsTable } from './NotificationEventsTable';
import { getNotificationEvents } from './notification-events.api';

const NOTIFICATION_EVENTS_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN']);

function canAccessNotificationEvents(role: string) {
  return NOTIFICATION_EVENTS_ALLOWED_ROLES.has(role);
}

function NotificationEventsHeader() {
  return (
    <section className="page-header">
      <div className="page-header__content">
        <p className="page-header__eyebrow">Notifications</p>
        <h1>Notification events</h1>
        <p className="page-header__subtitle">
          Internal notification metadata for staff review. ไม่ใช่หลักฐานการส่ง LINE หรือหลักฐานการชำระเงิน
        </p>
      </div>
      <div className="page-header__actions">
        <p className="muted">GET /notifications/events</p>
      </div>
    </section>
  );
}

export default async function NotificationEventsPage() {
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect('/login?redirectTo=/notifications/events');
  }

  if (!canAccessNotificationEvents(identity.role)) {
    return (
      <AppShell>
        <NotificationEventsHeader />
        <section className="card" data-testid="notification-events-denied">
          <h2>Access denied</h2>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดู internal notification event metadata</p>
        </section>
      </AppShell>
    );
  }

  const result = await getNotificationEvents();

  return (
    <AppShell>
      <section data-testid="notification-events-page">
        <NotificationEventsHeader />
      </section>
      {!result ? (
        <section className="card">
          <h2>ยังโหลด notification events ไม่สำเร็จ</h2>
          <p className="muted">ตรวจสอบ API แล้วลองใหม่อีกครั้ง</p>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>รายการล่าสุด</h2>
            <p className="muted">
              ตารางนี้แสดง metadata ล่าสุด {result.events.length} รายการ จาก limit {result.limit} รายการในสาขาปัจจุบัน
            </p>
          </section>
          <NotificationEventsTable events={result.events} />
        </>
      )}
    </AppShell>
  );
}
