// RTE: Owns the signed auth session cookie shape and options for API login/session endpoints.
// Boundary: cookie serialization/parsing only; does not fetch users, verify passwords, or guard product routes.
import type { CookieOptions, Request, Response } from 'express';

export const AUTH_SESSION_COOKIE = 'airbiz_session';

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const SESSION_VERSION = 2;

type AuthSessionPayload = {
  version: typeof SESSION_VERSION;
  userId: string;
  sessionVersion: number;
  expiresAt: string;
};

export type AuthSession = {
  userId: string;
  sessionVersion: number;
  expiresAt: Date;
};

export function getSessionSecret() {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret) {
    throw new Error('session configuration unavailable');
  }
  return secret;
}

function getSessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    signed: true,
    path: '/',
  };
}

function encodeSessionPayload(payload: AuthSessionPayload) {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

function decodeSessionPayload(value: string): AuthSessionPayload | null {
  try {
    const parsed = JSON.parse(Buffer.from(value, 'base64url').toString('utf8')) as Partial<AuthSessionPayload>;
    if (
      parsed.version !== SESSION_VERSION ||
      typeof parsed.userId !== 'string' ||
      typeof parsed.expiresAt !== 'string' ||
      typeof parsed.sessionVersion !== 'number' ||
      !Number.isInteger(parsed.sessionVersion) ||
      parsed.sessionVersion < 0
    ) {
      return null;
    }
    return { version: SESSION_VERSION, userId: parsed.userId, sessionVersion: parsed.sessionVersion, expiresAt: parsed.expiresAt };
  } catch {
    return null;
  }
}

export function setAuthSessionCookie(response: Response, userId: string, sessionVersion: number) {
  getSessionSecret();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const value = encodeSessionPayload({ version: SESSION_VERSION, userId, sessionVersion, expiresAt: expiresAt.toISOString() });
  response.cookie(AUTH_SESSION_COOKIE, value, {
    ...getSessionCookieOptions(),
    maxAge: SESSION_TTL_MS,
    expires: expiresAt,
  });
}

export function clearAuthSessionCookie(response: Response) {
  getSessionSecret();
  response.clearCookie(AUTH_SESSION_COOKIE, getSessionCookieOptions());
}

export function readAuthSessionCookie(request: Request): AuthSession | null {
  getSessionSecret();
  const signedCookies = request.signedCookies as Record<string, string | false | undefined> | undefined;
  const value = signedCookies?.[AUTH_SESSION_COOKIE];
  if (!value) {
    return null;
  }
  const payload = decodeSessionPayload(value);
  if (!payload) {
    return null;
  }
  const expiresAt = new Date(payload.expiresAt);
  if (Number.isNaN(expiresAt.getTime()) || expiresAt <= new Date()) {
    return null;
  }
  return { userId: payload.userId, sessionVersion: payload.sessionVersion, expiresAt };
}
