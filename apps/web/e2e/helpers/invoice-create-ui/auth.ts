import type { APIRequestContext, BrowserContext } from '@playwright/test';
import { addAuthSessionToBrowserContext, createAuthSession } from '../auth';
import type { LoginCredentials } from './types';

export async function signIn(request: APIRequestContext, context: BrowserContext, credentials: LoginCredentials) {
  const session = await createAuthSession(request, credentials);
  await addAuthSessionToBrowserContext(context, session);
}
