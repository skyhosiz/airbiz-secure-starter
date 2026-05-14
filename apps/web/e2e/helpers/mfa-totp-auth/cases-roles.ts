// RTE: MFA TOTP auth unaffected-role case body.
// Boundary: dispatcher/technician login assertions only.
import type { APIRequestContext } from '@playwright/test';
import { loginAndExpectRole } from './auth';
import { getRoleFixturesOrSkip } from './state';

export async function authenticateDispatcherAndTechnicianWithoutMfa(request: APIRequestContext) {
  const { dispatcher, technician } = getRoleFixturesOrSkip();

  await loginAndExpectRole(request, dispatcher, 'DISPATCHER');
  await loginAndExpectRole(request, technician, 'TECHNICIAN');
}
