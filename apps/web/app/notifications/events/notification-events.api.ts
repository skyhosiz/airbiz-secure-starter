// RTE: Loads internal notification event metadata for the protected web UI.
// Boundary: server-side GET helper only; no payloads, dedupe keys, sending, retrying, or status mutation.
import { cookies } from 'next/headers';

export type NotificationEventType =
  | 'PAYMENT_SLIP_SUBMITTED'
  | 'PAYMENT_VERIFIED'
  | 'PAYMENT_REJECTED'
  | 'PAYMENT_LINK_CREATED'
  | 'PAYMENT_LINK_REVOKED';

export type NotificationEventStatus = 'PENDING' | 'PROCESSED' | 'CANCELLED' | 'FAILED';

export type NotificationEventRow = {
  id: string;
  type: NotificationEventType;
  entityType: string;
  entityId: string;
  status: NotificationEventStatus;
  createdAt: string;
  updatedAt: string;
  processedAt: string | null;
  errorMessage: string | null;
  createdByUserId: string | null;
};

export type NotificationEventsResponse = {
  events: NotificationEventRow[];
  limit: number;
};

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

function getApiUrl() {
  return process.env.API_URL ?? 'http://localhost:4000';
}

export async function getNotificationEvents(): Promise<NotificationEventsResponse | null> {
  try {
    const response = await fetch(`${getApiUrl()}/notifications/events?limit=50`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Cookie: await getCookieHeader(),
      },
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}
