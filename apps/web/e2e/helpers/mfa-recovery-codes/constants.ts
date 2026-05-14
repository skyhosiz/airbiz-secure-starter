// RTE: Constants for MFA recovery code E2E helpers.
// Boundary: test constants only; no production auth behavior.
export const AUTH_COOKIE_NAME = 'airbiz_session';
export const RECOVERY_CODE_COUNT = 10;
export const RESET_EXPIRES_MS = 60 * 60 * 1000;
