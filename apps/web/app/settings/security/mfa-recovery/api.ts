import { isRecoveryCodeGeneratePayload, isRecoveryCodeStatusPayload } from './response';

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

export async function fetchRecoveryCodeStatus() {
  const response = await fetch(`${getApiUrl()}/auth/mfa/recovery-codes/status`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
  const payload: unknown = await response.json();
  if (!isRecoveryCodeStatusPayload(payload)) throw new Error('The recovery code status response was incomplete.');
  return payload;
}

export async function generateRecoveryCodes() {
  const response = await fetch(`${getApiUrl()}/auth/mfa/recovery-codes/generate`, { method: 'POST', credentials: 'include' });
  if (!response.ok) throw new Error(await readErrorMessage(response));
  const payload: unknown = await response.json();
  if (!isRecoveryCodeGeneratePayload(payload) || payload.recoveryCodes.length === 0) {
    throw new Error('The recovery code response was incomplete.');
  }
  return payload;
}
