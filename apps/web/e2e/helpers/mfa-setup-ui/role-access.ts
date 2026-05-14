// RTE: Role access assertions for the MFA setup UI E2E flow.
// Boundary: test UI assertions only; no role policy changes.
import { expect, type Page } from '@playwright/test';

export async function expectPrivilegedMfaSetupAccess(page: Page) {
  await expect(page.getByRole('heading', { name: 'Account security' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start MFA setup' })).toBeVisible();
  await expect(page.getByText('Protect this account with a TOTP authenticator app.')).toBeVisible();
}

export async function expectMfaSetupAccessDenied(page: Page) {
  await expect(page.getByRole('heading', { name: 'Access denied' })).toBeVisible();
  await expect(page.getByText('This account cannot manage MFA setup for privileged users.')).toBeVisible();
}
