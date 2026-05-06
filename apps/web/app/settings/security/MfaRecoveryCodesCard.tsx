// RTE: Manages MFA recovery code generation and one-time display for the security settings route.
// Boundary: client-side recovery-code UI state only; it must not store codes outside transient React state.
'use client';

import { useEffect, useState } from 'react';

type RecoveryCodeStatusPayload = {
  unusedCount: number;
};

type RecoveryCodeGeneratePayload = RecoveryCodeStatusPayload & {
  recoveryCodes: string[];
};

type RecoveryCodesStatus = 'idle' | 'loading' | 'generating';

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

function isRecoveryCodeStatusPayload(value: unknown): value is RecoveryCodeStatusPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<RecoveryCodeStatusPayload>;
  return typeof payload.unusedCount === 'number' && Number.isInteger(payload.unusedCount) && payload.unusedCount >= 0;
}

function isRecoveryCodeGeneratePayload(value: unknown): value is RecoveryCodeGeneratePayload {
  if (!isRecoveryCodeStatusPayload(value)) {
    return false;
  }

  const payload = value as Partial<RecoveryCodeGeneratePayload>;
  return Array.isArray(payload.recoveryCodes) && payload.recoveryCodes.every((code) => typeof code === 'string');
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
    // Keep fallback generic when the API does not return JSON.
  }

  return 'The recovery code request could not be completed.';
}

export function MfaRecoveryCodesCard({ mfaEnabled }: { mfaEnabled: boolean }) {
  const [status, setStatus] = useState<RecoveryCodesStatus>('idle');
  const [unusedCount, setUnusedCount] = useState<number | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!mfaEnabled || !isHydrated) {
      return;
    }

    let isActive = true;

    async function loadStatus() {
      setStatus('loading');
      setError(null);

      try {
        const response = await fetch(`${getApiUrl()}/auth/mfa/recovery-codes/status`, {
          method: 'GET',
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error(await readErrorMessage(response));
        }

        const payload: unknown = await response.json();

        if (!isRecoveryCodeStatusPayload(payload)) {
          throw new Error('The recovery code status response was incomplete.');
        }

        if (isActive) {
          setUnusedCount(payload.unusedCount);
          setStatus('idle');
        }
      } catch (statusError) {
        if (isActive) {
          setUnusedCount(null);
          setStatus('idle');
          setError(statusError instanceof Error ? statusError.message : 'Recovery code status could not be loaded.');
        }
      }
    }

    void loadStatus();

    return () => {
      isActive = false;
    };
  }, [isHydrated, mfaEnabled]);

  async function handleGenerate() {
    setStatus('generating');
    setError(null);
    setRecoveryCodes([]);

    try {
      const response = await fetch(`${getApiUrl()}/auth/mfa/recovery-codes/generate`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(await readErrorMessage(response));
      }

      const payload: unknown = await response.json();

      if (!isRecoveryCodeGeneratePayload(payload) || payload.recoveryCodes.length === 0) {
        throw new Error('The recovery code response was incomplete.');
      }

      setRecoveryCodes(payload.recoveryCodes);
      setUnusedCount(payload.unusedCount);
      setStatus('idle');
    } catch (generateError) {
      setStatus('idle');
      setError(generateError instanceof Error ? generateError.message : 'Recovery codes could not be generated.');
    }
  }

  function clearDisplayedCodes() {
    setRecoveryCodes([]);
  }

  if (!mfaEnabled) {
    return (
      <section className="card">
        <h2>Recovery codes</h2>
        <p className="muted">Enable MFA before generating recovery codes for this account.</p>
      </section>
    );
  }

  const isBusy = status === 'loading' || status === 'generating';

  return (
    <section className="card">
      <h2>Recovery codes</h2>
      <p className="muted">Use recovery codes only when the authenticator app is unavailable.</p>
      <p className="muted" aria-live="polite">
        Unused recovery codes: {unusedCount === null ? 'Unknown' : unusedCount}
      </p>

      {recoveryCodes.length > 0 ? (
        <div className="recovery-code-panel">
          <p className="muted">Save these recovery codes now. They will not be shown again.</p>
          <p className="muted">Each code can be used once.</p>
          <p className="muted">Do not share these codes.</p>
          <ul className="recovery-code-list" aria-label="MFA recovery codes">
            {recoveryCodes.map((code) => (
              <li key={code}>
                <code>{code}</code>
              </li>
            ))}
          </ul>
          <button className="button" type="button" onClick={clearDisplayedCodes}>
            I have saved these codes
          </button>
        </div>
      ) : null}

      {error ? (
        <p className="muted" role="alert">
          {error}
        </p>
      ) : null}

      <button className="button" type="button" disabled={!isHydrated || isBusy} onClick={handleGenerate}>
        {status === 'generating' ? 'Generating recovery codes...' : 'Generate recovery codes'}
      </button>
    </section>
  );
}
