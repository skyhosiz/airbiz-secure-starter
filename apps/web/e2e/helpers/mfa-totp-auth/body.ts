// RTE: Safe response body helpers for MFA TOTP auth E2E assertions.
// Boundary: formats API response bodies only; no secrets are added.
export function formatSafeApiBody(bodyText: string) {
  const trimmed = bodyText.trim();

  if (!trimmed) {
    return '(empty body)';
  }

  try {
    return JSON.stringify(JSON.parse(trimmed));
  } catch {
    return trimmed;
  }
}

export function parseJsonBody(bodyText: string): unknown {
  return JSON.parse(bodyText) as unknown;
}
