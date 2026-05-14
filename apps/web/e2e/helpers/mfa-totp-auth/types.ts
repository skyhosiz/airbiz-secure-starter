// RTE: MFA TOTP auth E2E data contracts.
// Boundary: type declarations only; no fixture mutation or secret logging.
export type UserRole = 'OWNER' | 'DISPATCHER' | 'TECHNICIAN';

export type LoginCredentials = {
  email: string;
  password: string;
};

export type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  branchId: string;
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

export type TotpSetupPayload = {
  secret: string;
  otpauthUrl: string;
};

export type OwnerFixture = LoginCredentials & {
  userId: string;
  totpSecret: string | null;
};

export type RoleFixture = LoginCredentials & {
  userId: string;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchId: string | null;
  owner: OwnerFixture | null;
  dispatcher: RoleFixture | null;
  technician: RoleFixture | null;
  createdUserIds: string[];
  createdBranchIds: string[];
};
