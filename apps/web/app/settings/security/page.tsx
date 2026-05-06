// RTE: Renders the protected security settings route for OWNER/ADMIN MFA setup.
// Boundary: SSR auth/role gate and page composition only; the setup mutation flow lives in MfaSetupCard.
import { redirect } from 'next/navigation';
import { AppShell } from '../../../components/AppShell';
import { getCurrentAuthIdentity } from '../../auth/session';
import { MfaRecoveryCodesCard } from './MfaRecoveryCodesCard';
import { MfaSetupCard } from './MfaSetupCard';

const MFA_SETTINGS_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN']);

function canAccessMfaSettings(role: string) {
  return MFA_SETTINGS_ALLOWED_ROLES.has(role);
}

export default async function SecuritySettingsPage() {
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect('/login?redirectTo=/settings/security');
  }

  if (!canAccessMfaSettings(identity.role)) {
    return (
      <AppShell>
        <section className="page-header">
          <div className="page-header__content">
            <p className="page-header__eyebrow">Security</p>
            <h1>Account security</h1>
            <p className="page-header__subtitle">MFA settings for privileged accounts.</p>
          </div>
          <div className="page-header__actions">
            <p className="muted">GET /auth/me</p>
          </div>
        </section>

        <section className="card">
          <h2>Access denied</h2>
          <p className="muted">This account cannot manage MFA setup for privileged users.</p>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">Security</p>
          <h1>Account security</h1>
          <p className="page-header__subtitle">Configure a TOTP authenticator app for OWNER and ADMIN access.</p>
        </div>
        <div className="page-header__actions">
          <p className="muted">GET /auth/me</p>
        </div>
      </section>

      <MfaSetupCard initialMfaEnabled={identity.mfaEnabled} />
      <MfaRecoveryCodesCard mfaEnabled={identity.mfaEnabled} />
    </AppShell>
  );
}
