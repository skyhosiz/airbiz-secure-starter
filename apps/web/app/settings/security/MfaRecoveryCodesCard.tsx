// RTE: Manages MFA recovery code generation and one-time display for the security settings route.
// Boundary: client-side recovery-code UI state only; it must not store codes outside transient React state.
'use client';

import { useRecoveryCodes } from './mfa-recovery/use-recovery-codes';

export function MfaRecoveryCodesCard({ mfaEnabled }: { mfaEnabled: boolean }) {
  if (!mfaEnabled) {
    return (
      <section className="card">
        <h2>Recovery codes</h2>
        <p className="muted">Enable MFA before generating recovery codes for this account.</p>
      </section>
    );
  }
  return <EnabledRecoveryCodes />;
}

function EnabledRecoveryCodes() {
  const { status, unusedCount, recoveryCodes, error, isHydrated, handleGenerate, clearDisplayedCodes } = useRecoveryCodes();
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
