// RTE: Types for MFA setup UI E2E fixtures.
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

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchId: string | null;
  owner: FixtureCredentials | null;
  admin: FixtureCredentials | null;
  dispatcher: FixtureCredentials | null;
  technician: FixtureCredentials | null;
  createdUserIds: string[];
  createdBranchIds: string[];
};

export type PrismaClientLike = {
  branch: {
    create(args: { data: { id: string; name: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  user: {
    create(args: {
      data: {
        branchId: string;
        fullName: string;
        email: string;
        passwordHash: string;
        passwordResetRequired: boolean;
        passwordChangedAt: null;
        passwordResetRequiredAt: null;
        passwordResetExpiresAt: null;
        role: UserRole;
        isActive: boolean;
      };
      select: { id: true; email: true };
    }): Promise<{ id: string; email: string }>;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  $disconnect(): Promise<void>;
};
