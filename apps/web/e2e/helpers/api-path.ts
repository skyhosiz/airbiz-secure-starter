import type { Response } from '@playwright/test';

function normalizeApiPath(pathname: string) {
  const normalized = pathname.replace(/\/{2,}/g, '/').replace(/\/$/, '');
  return normalized || '/';
}

export function hasApiPath(response: Response, expectedPath: string) {
  return normalizeApiPath(new URL(response.url()).pathname) === normalizeApiPath(expectedPath);
}
