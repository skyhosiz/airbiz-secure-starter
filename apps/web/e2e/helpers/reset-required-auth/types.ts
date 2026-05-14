// RTE: Reset-required auth E2E data contracts.
// Boundary: type declarations only; no fixture creation or auth bypass.
export type UserRole = 'OWNER' | 'DISPATCHER' | 'TECHNICIAN';

export type ResetFixture = {
  userId: string;
  email: string;
  temporaryPassword: string;
  newPassword: string;
  staleCookieHeader: string;
  staleCookieBrowserValue: string;
};

export type LoginFixture = {
  userId: string;
  email: string;
  password: string;
  role: Extract<UserRole, 'DISPATCHER' | 'TECHNICIAN'>;
};

export type ResetRequiredPayload = {
  resetRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
  passwordResetExpiresAt: string;
};

export type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  branchId: string;
};

export type AuditLogRow = {
  action: string;
  entityType: string;
  entityId: string;
  userId: string | null;
  metadataJson: unknown;
};

export type SetupState = {
  resetFixture: ResetFixture | null;
  dispatcherFixture: LoginFixture | null;
  technicianFixture: LoginFixture | null;
  blocker: string | null;
  cleanup: string;
  residue: string;
  createdUserIds: string[];
};

export type ResetAuditFixture = Pick<ResetFixture, 'userId' | 'email' | 'temporaryPassword' | 'newPassword'>;
