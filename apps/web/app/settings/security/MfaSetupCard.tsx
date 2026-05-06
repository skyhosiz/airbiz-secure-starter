// RTE: Runs the authenticated OWNER/ADMIN MFA setup flow from the security settings page.
// Boundary: client-side setup state only; it must not persist MFA secrets outside transient React state.
'use client';

import { FormEvent, useEffect, useState } from 'react';

type MfaSetupPayload = {
  secret: string;
  otpauthUrl: string;
};

type MeResponse = {
  mfaEnabled: boolean;
};

type SetupStatus = 'idle' | 'settingUp' | 'readyToEnable' | 'enabling' | 'enabled';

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

function isMfaSetupPayload(value: unknown): value is MfaSetupPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<MfaSetupPayload>;
  return typeof payload.secret === 'string' && typeof payload.otpauthUrl === 'string';
}

function isMeResponse(value: unknown): value is MeResponse {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<MeResponse>;
  return typeof payload.mfaEnabled === 'boolean';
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

  return 'The MFA request could not be completed.';
}

export function MfaSetupCard({ initialMfaEnabled }: { initialMfaEnabled: boolean }) {
  const [status, setStatus] = useState<SetupStatus>(initialMfaEnabled ? 'enabled' : 'idle');
  const [error, setError] = useState<string | null>(null);
  const [secret, setSecret] = useState('');
  const [otpauthUrl, setOtpauthUrl] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [copiedField, setCopiedField] = useState<'secret' | 'otpauthUrl' | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const isSettingUp = status === 'settingUp';
  const isEnabling = status === 'enabling';
  const isReadyToEnable = status === 'readyToEnable';
  const isEnabled = status === 'enabled';

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  function clearSetupState(nextStatus: SetupStatus = 'idle') {
    setSecret('');
    setOtpauthUrl('');
    setTotpCode('');
    setCopiedField(null);
    setStatus(nextStatus);
  }

  async function copyValue(value: string, field: 'secret' | 'otpauthUrl') {
    if (!value || !navigator.clipboard?.writeText) {
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
    } catch {
      setCopiedField(null);
    }
  }

  async function handleStartSetup() {
    setStatus('settingUp');
    setError(null);
    setCopiedField(null);

    try {
      const response = await fetch(`${getApiUrl()}/auth/mfa/totp/setup`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(await readErrorMessage(response));
      }

      const payload: unknown = await response.json();

      if (!isMfaSetupPayload(payload)) {
        throw new Error('The MFA setup response was incomplete.');
      }

      setSecret(payload.secret);
      setOtpauthUrl(payload.otpauthUrl);
      setTotpCode('');
      setStatus('readyToEnable');
    } catch (setupError) {
      clearSetupState('idle');
      setError(setupError instanceof Error ? setupError.message : 'The MFA setup request failed.');
    }
  }

  async function handleEnable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!secret || !totpCode.trim()) {
      setError('Enter the 6-digit code from your authenticator app.');
      return;
    }

    setStatus('enabling');
    setError(null);

    try {
      const enableResponse = await fetch(`${getApiUrl()}/auth/mfa/totp/enable`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          secret,
          totpCode: totpCode.trim(),
        }),
      });

      if (!enableResponse.ok) {
        throw new Error(await readErrorMessage(enableResponse));
      }

      const meResponse = await fetch(`${getApiUrl()}/auth/me`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!meResponse.ok) {
        throw new Error('Unable to confirm the current session after enabling MFA.');
      }

      const mePayload: unknown = await meResponse.json();

      if (!isMeResponse(mePayload) || !mePayload.mfaEnabled) {
        throw new Error('The authenticated session did not confirm MFA as enabled.');
      }

      clearSetupState('enabled');
    } catch (enableError) {
      setStatus('readyToEnable');
      setTotpCode('');
      setError(enableError instanceof Error ? enableError.message : 'MFA could not be enabled.');
    }
  }

  if (isEnabled) {
    return (
      <section className="card">
        <h2>MFA is enabled</h2>
        <p className="muted">Your authenticator app is now required for future OWNER/ADMIN logins.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Authenticator app setup</h2>
      <p className="muted">
        Protect this account with a TOTP authenticator app. The setup key is shown only during the current setup flow.
      </p>

      {!isReadyToEnable ? (
        <>
          {error ? (
            <p className="muted" role="alert">
              {error}
            </p>
          ) : (
            <p className="muted">Start setup when you are ready to scan or save the setup key.</p>
          )}
          <button className="button" type="button" disabled={!isHydrated || isSettingUp} onClick={handleStartSetup}>
            {isSettingUp ? 'Preparing setup...' : 'Start MFA setup'}
          </button>
        </>
      ) : (
        <form onSubmit={handleEnable}>
          <div>
            <label htmlFor="mfa-setup-secret">Setup key</label>
            <input id="mfa-setup-secret" type="text" value={secret} readOnly />
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="button" type="button" onClick={() => void copyValue(secret, 'secret')}>
              {copiedField === 'secret' ? 'Setup key copied' : 'Copy setup key'}
            </button>
          </div>

          <div>
            <label htmlFor="mfa-setup-url">Authenticator URL</label>
            <textarea id="mfa-setup-url" value={otpauthUrl} readOnly />
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="button" type="button" onClick={() => void copyValue(otpauthUrl, 'otpauthUrl')}>
              {copiedField === 'otpauthUrl' ? 'Authenticator URL copied' : 'Copy authenticator URL'}
            </button>
          </div>

          <div>
            <label htmlFor="mfa-setup-code">6-digit authenticator code</label>
            <input
              id="mfa-setup-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={totpCode}
              onChange={(event) => setTotpCode(event.target.value)}
              disabled={isEnabling}
            />
          </div>

          <ol className="muted">
            <li>Open your authenticator app.</li>
            <li>Choose manual setup or enter a setup key.</li>
            <li>Copy the setup key from this page.</li>
            <li>Enter the 6-digit code to enable MFA.</li>
          </ol>

          <p className="muted">Scan or save this setup key now. For security, it will not be shown again.</p>
          <p className="muted">If you leave or refresh this page before verifying, you will need to restart setup.</p>
          <p className="muted">Do not share this key.</p>

          {error ? (
            <p className="muted" role="alert">
              {error}
            </p>
          ) : (
            <p className="muted">Enter the current 6-digit code from your authenticator app to finish setup.</p>
          )}

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="button" type="submit" disabled={isEnabling}>
              {isEnabling ? 'Enabling MFA...' : 'Enable MFA'}
            </button>
            <button className="button" type="button" disabled={isEnabling} onClick={() => clearSetupState()}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
