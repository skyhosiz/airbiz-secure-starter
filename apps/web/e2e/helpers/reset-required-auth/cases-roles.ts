// RTE: Reset-required auth unaffected-role case body.
// Boundary: dispatcher/technician login assertions only.
import type { APIRequestContext } from '@playwright/test';
import { loginAndExpectRole } from './role-auth';
import { getDispatcherCredentialsOrSkip, getTechnicianCredentialsOrSkip } from './state';

export async function authenticateNormalDispatcherAndTechnician(request: APIRequestContext) {
  const dispatcherCredentials = getDispatcherCredentialsOrSkip();
  const technicianCredentials = getTechnicianCredentialsOrSkip();

  await loginAndExpectRole(request, dispatcherCredentials, 'DISPATCHER');
  await loginAndExpectRole(request, technicianCredentials, 'TECHNICIAN');
}
