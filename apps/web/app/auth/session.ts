// RTE: Provides server-side auth session lookup for protected web routes.
// Boundary: reads current request cookies and verifies identity through the API; does not own route guards or client auth state.
import 'server-only';

import { cookies } from 'next/headers';

export type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  branchId: string;
  mfaEnabled: boolean;
};

function getApiUrl() {
  return process.env.API_URL ?? 'http://localhost:4000';
}

function isAuthIdentity(value: unknown): value is AuthIdentity {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const identity = value as Partial<AuthIdentity>;
  return (
    typeof identity.id === 'string' &&
    typeof identity.email === 'string' &&
    typeof identity.fullName === 'string' &&
    typeof identity.role === 'string' &&
    typeof identity.branchId === 'string' &&
    typeof identity.mfaEnabled === 'boolean'
  );
}

export async function getCurrentAuthIdentity(): Promise<AuthIdentity | null> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');

  if (!cookieHeader) {
    return null;
  }

  try {
    const response = await fetch(`${getApiUrl()}/auth/me`, {
      method: 'GET',
      headers: {
        Cookie: cookieHeader,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    const payload: unknown = await response.json();

    if (!isAuthIdentity(payload)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
