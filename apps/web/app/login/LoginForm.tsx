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
  mfaEnabled: boolean;
};

type ResetRequiredResponse = {
  resetRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
  passwordResetExpiresAt: string;
};

type MfaRequiredResponse = {
  mfaRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
};

type LoginStatus =
  | 'idle'
  | 'submitting'
  | 'success'
  | 'resetRequired'
  | 'resetSubmitting'
  | 'resetCompleted'
  | 'mfaRequired'
  | 'mfaSubmitting';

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

function isResetRequiredResponse(value: unknown): value is ResetRequiredResponse {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<ResetRequiredResponse>;
  return (
    payload.resetRequired === true &&
    typeof payload.email === 'string' &&
    (payload.role === 'OWNER' || payload.role === 'ADMIN') &&
    typeof payload.passwordResetExpiresAt === 'string'
  );
}

function isMfaRequiredResponse(value: unknown): value is MfaRequiredResponse {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<MfaRequiredResponse>;
  return payload.mfaRequired === true && typeof payload.email === 'string' && (payload.role === 'OWNER' || payload.role === 'ADMIN');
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
  const [resetEmail, setResetEmail] = useState('');
  const [resetCurrentPassword, setResetCurrentPassword] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [mfaEmail, setMfaEmail] = useState('');
  const [mfaPassword, setMfaPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  function returnToLogin() {
    setStatus('idle');
    setError(null);
    setIdentity(null);
    setPassword('');
    setResetEmail('');
    setResetCurrentPassword('');
    setResetNewPassword('');
    setMfaEmail('');
    setMfaPassword('');
    setTotpCode('');
    setRecoveryCode('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === 'submitting') {
      return;
    }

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

      const loginPayload: unknown = await loginResponse.json();

      if (isResetRequiredResponse(loginPayload)) {
        setResetEmail(loginPayload.email);
        setResetCurrentPassword(password);
        setResetNewPassword('');
        setPassword('');
        setStatus('resetRequired');
        setError(null);
        return;
      }

      if (isMfaRequiredResponse(loginPayload)) {
        setMfaEmail(loginPayload.email);
        setMfaPassword(password);
        setTotpCode('');
        setRecoveryCode('');
        setPassword('');
        setStatus('mfaRequired');
        setError(null);
        return;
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

  async function handleMfaSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTotpCode = totpCode.trim();
    const trimmedRecoveryCode = recoveryCode.trim();

    if (!mfaEmail || !mfaPassword || (!trimmedTotpCode && !trimmedRecoveryCode)) {
      setError('Enter an authenticator code or one recovery code.');
      return;
    }

    if (trimmedTotpCode && trimmedRecoveryCode) {
      setError('Use either an authenticator code or a recovery code, not both.');
      return;
    }

    setStatus('mfaSubmitting');
    setError(null);

    try {
      const apiUrl = getApiUrl();
      const loginResponse = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: mfaEmail,
          password: mfaPassword,
          ...(trimmedTotpCode ? { totpCode: trimmedTotpCode } : {}),
          ...(trimmedRecoveryCode ? { recoveryCode: trimmedRecoveryCode } : {}),
        }),
      });

      if (!loginResponse.ok) {
        const errorMessage = await readErrorMessage(loginResponse);
        throw new Error(errorMessage || 'Authenticator code could not be verified.');
      }

      const meResponse = await fetch(`${apiUrl}/auth/me`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!meResponse.ok) {
        throw new Error('Unable to confirm the authenticated session.');
      }

      const mePayload: unknown = await meResponse.json();

      if (!isAuthIdentity(mePayload)) {
        throw new Error('The authenticated user response was incomplete.');
      }

      setIdentity(mePayload);
      setMfaEmail('');
      setMfaPassword('');
      setTotpCode('');
      setRecoveryCode('');
      setStatus('success');
      router.push(getSafeRedirectPath());
    } catch (error) {
      setTotpCode('');
      setRecoveryCode('');
      setStatus('mfaRequired');
      setError(error instanceof Error ? error.message : 'MFA code could not be verified.');
    }
  }

  async function handleResetSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!resetEmail || !resetCurrentPassword || !resetNewPassword) {
      setError('Enter the temporary password and a new password.');
      return;
    }

    setStatus('resetSubmitting');
    setError(null);

    try {
      const apiUrl = getApiUrl();
      const resetResponse = await fetch(`${apiUrl}/auth/required-password-reset/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: resetEmail,
          currentPassword: resetCurrentPassword,
          newPassword: resetNewPassword,
        }),
      });

      if (!resetResponse.ok) {
        const errorMessage = await readErrorMessage(resetResponse);
        throw new Error(errorMessage || 'Password reset could not be completed. Return to login and try again.');
      }

      setResetCurrentPassword('');
      setResetNewPassword('');
      setPassword('');
      setStatus('resetCompleted');
      setError(null);
    } catch (error) {
      setResetCurrentPassword('');
      setResetNewPassword('');
      setStatus('resetRequired');
      setError(
        error instanceof Error
          ? error.message
          : 'Password reset could not be completed. Return to login and try again.',
      );
    }
  }

  const isSubmitting = status === 'submitting';
  const isResetSubmitting = status === 'resetSubmitting';
  const isMfaSubmitting = status === 'mfaSubmitting';

  if (status === 'mfaRequired' || status === 'mfaSubmitting') {
    return (
      <form onSubmit={handleMfaSubmit}>
        <div>
          <label htmlFor="totp-code">Authenticator code</label>
          <input
            id="totp-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={totpCode}
            onChange={(event) => setTotpCode(event.target.value)}
            disabled={isMfaSubmitting}
          />
        </div>
        <div>
          <label htmlFor="recovery-code">Recovery code</label>
          <input
            id="recovery-code"
            type="text"
            inputMode="text"
            autoComplete="one-time-code"
            value={recoveryCode}
            onChange={(event) => setRecoveryCode(event.target.value)}
            disabled={isMfaSubmitting}
          />
        </div>
        {error ? (
          <p className="muted" role="alert">
            {error}
          </p>
        ) : (
          <p className="muted">Enter the code from the authenticator app or use one saved recovery code.</p>
        )}
        <button className="button" type="submit" disabled={isMfaSubmitting}>
          {isMfaSubmitting ? 'Verifying...' : 'Verify'}
        </button>
        <button className="button" type="button" disabled={isMfaSubmitting} onClick={returnToLogin}>
          Back to login
        </button>
      </form>
    );
  }

  if (status === 'resetRequired' || status === 'resetSubmitting') {
    return (
      <form onSubmit={handleResetSubmit}>
        <div>
          <label htmlFor="reset-current-password">Current temporary password</label>
          <input
            id="reset-current-password"
            type="password"
            autoComplete="current-password"
            value={resetCurrentPassword}
            onChange={(event) => setResetCurrentPassword(event.target.value)}
            disabled={isResetSubmitting}
          />
        </div>
        <div>
          <label htmlFor="reset-new-password">New password</label>
          <input
            id="reset-new-password"
            type="password"
            autoComplete="new-password"
            value={resetNewPassword}
            onChange={(event) => setResetNewPassword(event.target.value)}
            disabled={isResetSubmitting}
          />
        </div>
        {error ? (
          <p className="muted" role="alert">
            {error}
          </p>
        ) : (
          <p className="muted">Password reset is required before this account can continue.</p>
        )}
        <button className="button" type="submit" disabled={isResetSubmitting}>
          {isResetSubmitting ? 'Resetting password...' : 'Reset password'}
        </button>
        <button className="button" type="button" disabled={isResetSubmitting} onClick={returnToLogin}>
          Back to login
        </button>
      </form>
    );
  }

  if (status === 'resetCompleted') {
    return (
      <form>
        <p className="muted" aria-live="polite">
          Password reset complete. Please log in again.
        </p>
        <button className="button" type="button" onClick={returnToLogin}>
          Back to login
        </button>
      </form>
    );
  }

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
