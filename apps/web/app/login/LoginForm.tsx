// RTE: Handles the browser-only login mutation flow for the login route.
// Boundary: client form state and auth API calls only; it must not own route guards or global auth state.
'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  branchId: string;
};

type LoginStatus = 'idle' | 'submitting' | 'success';

function getApiUrl() {
  return process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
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
    typeof identity.branchId === 'string'
  );
}

function getSafeRedirectPath() {
  const fallbackPath = '/dashboard';

  if (typeof window === 'undefined') {
    return fallbackPath;
  }

  const redirectTo = new URLSearchParams(window.location.search).get('redirectTo');

  if (!redirectTo || !redirectTo.startsWith('/') || redirectTo.startsWith('//')) {
    return fallbackPath;
  }

  return redirectTo;
}

async function readErrorMessage(response: Response) {
  try {
    const payload = (await response.json()) as { message?: unknown };

    if (Array.isArray(payload.message)) {
      return payload.message.join(', ');
    }

    if (typeof payload.message === 'string') {
      return payload.message;
    }
  } catch {
    // Keep the user-facing error generic when the API does not return JSON.
  }

  return 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน';
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<LoginStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [identity, setIdentity] = useState<AuthIdentity | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError('กรุณากรอกอีเมลและรหัสผ่าน');
      return;
    }

    setStatus('submitting');
    setError(null);
    setIdentity(null);

    try {
      const apiUrl = getApiUrl();
      const loginResponse = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      if (!loginResponse.ok) {
        const errorMessage = await readErrorMessage(loginResponse);
        throw new Error(errorMessage || 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน');
      }

      const meResponse = await fetch(`${apiUrl}/auth/me`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!meResponse.ok) {
        throw new Error('ยังยืนยัน session ไม่สำเร็จ กรุณาลองเข้าสู่ระบบอีกครั้ง');
      }

      const mePayload: unknown = await meResponse.json();

      if (!isAuthIdentity(mePayload)) {
        throw new Error('ข้อมูลผู้ใช้จากระบบไม่ครบ กรุณาลองใหม่อีกครั้ง');
      }

      setIdentity(mePayload);
      setStatus('success');
      router.push(getSafeRedirectPath());
    } catch (error) {
      setStatus('idle');
      setError(error instanceof Error ? error.message : 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    }
  }

  const isSubmitting = status === 'submitting';

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="email">อีเมล</label>
        <input
          id="email"
          type="email"
          placeholder="owner@example.com"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={isSubmitting}
        />
      </div>
      <div>
        <label htmlFor="password">รหัสผ่าน</label>
        <input
          id="password"
          type="password"
          placeholder="••••••••••••"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={isSubmitting}
        />
      </div>
      {error ? (
        <p className="muted" role="alert">
          {error || 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน'}
        </p>
      ) : null}
      {identity ? (
        <p className="muted" aria-live="polite">
          ยืนยันผู้ใช้แล้ว: {identity.fullName} ({identity.role})
        </p>
      ) : null}
      <button className="button" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
      </button>
    </form>
  );
}
