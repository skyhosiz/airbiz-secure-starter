// RTE: Reset-required auth E2E constants shared by the spec shell and helpers.
// Boundary: test constants only; does not include secrets or mutable fixture state.
export const AUTH_COOKIE_NAME = 'airbiz_session';
export const RESET_OWNER_BRANCH_ID = 'dev-test-branch';
export const RESET_EXPIRES_MS = 60 * 60 * 1000;
export const RESET_AUDIT_ACTIONS = {
  loginChallenge: 'PASSWORD_RESET_REQUIRED_LOGIN_CHALLENGE',
  completed: 'PASSWORD_RESET_COMPLETED',
  failed: 'PASSWORD_RESET_FAILED',
} as const;
export const RESET_AUDIT_ACTION_LIST = Object.values(RESET_AUDIT_ACTIONS);
export type ResetAuditAction = (typeof RESET_AUDIT_ACTIONS)[keyof typeof RESET_AUDIT_ACTIONS];
