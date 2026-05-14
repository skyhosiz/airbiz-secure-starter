// RTE: Types for MFA recovery code E2E fixtures.
// Boundary: test-only structural contracts; no production auth behavior.
export type UserRole = 'OWNER' | 'ADMIN' | 'DISPATCHER' | 'TECHNICIAN';

export type LoginCredentials = {
  email: string;
  password: string;
};

export type FixtureCredentials = LoginCredentials & { userId: string };

export type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  branchId: string;
  mfaEnabled: boolean;
};

export type MfaRequiredPayload = {
  mfaRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
};

export type ResetRequiredPayload = {
  resetRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
  passwordResetExpiresAt: string;
};

export type RecoveryStatusPayload = {
  unusedCount: number;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchId: string | null;
  owner: FixtureCredentials | null;
  admin: FixtureCredentials | null;
  dispatcher: FixtureCredentials | null;
  technician: FixtureCredentials | null;
  ownerRecoveryCodes: string[];
  adminRecoveryCodes: string[];
  createdUserIds: string[];
  createdBranchIds: string[];
};
