// RTE: Operator-run owner bootstrap/reset script for production-safe access recovery.
// Boundary: script-only; no public API, no login contract changes, no UI behavior.
import { PrismaClient, UserRole } from '@prisma/client';
import { randomUUID } from 'crypto';
import { hashPassword } from '../src/auth/password-hash';

const OWNER_CONFIRM_PHRASE = 'BOOTSTRAP_OWNER_I_UNDERSTAND_THIS_UPDATES_OWNER_ACCESS';
const OWNER_PRODUCTION_CONFIRM_PHRASE = 'YES_I_AM_BOOTSTRAPPING_PRODUCTION_OWNER';
const PLACEHOLDER_PASSWORD_PATTERNS = ['replace-with', 'placeholder', 'changeme', 'change-me', 'example'];
const REQUIRED_LIFECYCLE_COLUMNS = [
  'passwordResetRequired',
  'passwordChangedAt',
  'passwordResetRequiredAt',
] as const;

type SafeOwnerOutput = {
  action: 'created' | 'updated';
  id: string;
  email: string;
  role: string;
  branchId: string;
  isActive: boolean;
  passwordResetRequired: boolean;
};

type SafeOwnerRow = {
  id: string;
  email: string;
  role: string;
  branchId: string;
  isActive: boolean;
  passwordResetRequired: boolean;
};

function requireEnv(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function requireBootstrapEmail() {
  const email = normalizeEmail(requireEnv('BOOTSTRAP_OWNER_EMAIL'));

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('BOOTSTRAP_OWNER_EMAIL must be a valid email');
  }

  return email;
}

function requireBootstrapPassword() {
  const value = process.env.BOOTSTRAP_OWNER_TEMP_PASSWORD;

  if (value === undefined) {
    throw new Error('BOOTSTRAP_OWNER_TEMP_PASSWORD is required');
  }

  const trimmedValue = value.trim();
  const normalizedValue = trimmedValue.toLowerCase();

  if (!trimmedValue) {
    throw new Error('BOOTSTRAP_OWNER_TEMP_PASSWORD is required');
  }

  if (
    (trimmedValue.startsWith('<') && trimmedValue.endsWith('>')) ||
    PLACEHOLDER_PASSWORD_PATTERNS.some((pattern) => normalizedValue.includes(pattern))
  ) {
    throw new Error('BOOTSTRAP_OWNER_TEMP_PASSWORD contains a placeholder value');
  }

  return trimmedValue;
}

function assertConfirmationGuards() {
  if (process.env.BOOTSTRAP_OWNER_CONFIRM !== OWNER_CONFIRM_PHRASE) {
    throw new Error('BOOTSTRAP_OWNER_CONFIRM confirmation is required');
  }

  if (process.env.NODE_ENV === 'production') {
    if (process.env.BOOTSTRAP_OWNER_ALLOW_PRODUCTION !== OWNER_PRODUCTION_CONFIRM_PHRASE) {
      throw new Error('BOOTSTRAP_OWNER_ALLOW_PRODUCTION confirmation is required when NODE_ENV=production');
    }
  }
}

async function assertLifecycleColumnsExist(prisma: PrismaClient) {
  const rows = await prisma.$queryRaw<Array<{ column_name: string }>>`
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'User'
      AND column_name IN (
        'passwordResetRequired',
        'passwordChangedAt',
        'passwordResetRequiredAt'
      )
  `;
  const columns = new Set(rows.map((row) => row.column_name));
  const missingColumn = REQUIRED_LIFECYCLE_COLUMNS.find((column) => !columns.has(column));

  if (missingColumn) {
    throw new Error('password lifecycle columns are missing; apply the reviewed migration before running bootstrap-owner');
  }
}

async function requireExistingBranch(prisma: PrismaClient, branchId: string) {
  const branch = await prisma.branch.findUnique({
    where: { id: branchId },
    select: { id: true, name: true },
  });

  if (!branch) {
    throw new Error('BOOTSTRAP_OWNER_BRANCH_ID does not match an existing Branch');
  }

  return branch;
}

async function bootstrapOwner() {
  const email = requireBootstrapEmail();
  const tempPassword = requireBootstrapPassword();
  const branchId = requireEnv('BOOTSTRAP_OWNER_BRANCH_ID');
  assertConfirmationGuards();

  const prisma = new PrismaClient();

  try {
    await assertLifecycleColumnsExist(prisma);
    await requireExistingBranch(prisma, branchId);

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        role: true,
        branchId: true,
      },
    });

    if (existingUser && existingUser.branchId !== branchId) {
      throw new Error('existing owner email belongs to a different Branch');
    }

    if (existingUser && existingUser.role !== UserRole.OWNER) {
      throw new Error('existing user is not OWNER; bootstrap-owner refuses to change role');
    }

    const passwordHash = await hashPassword(tempPassword);
    const now = new Date();

    if (!existingUser) {
      const users = await prisma.$queryRaw<SafeOwnerRow[]>`
        INSERT INTO "User" (
          "id",
          "branchId",
          "fullName",
          "email",
          "passwordHash",
          "role",
          "isActive",
          "passwordResetRequired",
          "passwordResetRequiredAt",
          "passwordChangedAt",
          "createdAt",
          "updatedAt"
        )
        VALUES (
          ${randomUUID()},
          ${branchId},
          'Bootstrap Owner',
          ${email},
          ${passwordHash},
          CAST(${UserRole.OWNER} AS "UserRole"),
          true,
          true,
          ${now},
          NULL,
          ${now},
          ${now}
        )
        RETURNING
          "id",
          "email",
          "role"::text AS "role",
          "branchId",
          "isActive",
          "passwordResetRequired"
      `;
      const user = users[0];

      return { action: 'created', ...user } satisfies SafeOwnerOutput;
    }

    const users = await prisma.$queryRaw<SafeOwnerRow[]>`
      UPDATE "User"
      SET
        "passwordHash" = ${passwordHash},
        "isActive" = true,
        "passwordResetRequired" = true,
        "passwordResetRequiredAt" = ${now},
        "passwordChangedAt" = NULL,
        "updatedAt" = ${now}
      WHERE "email" = ${email}
      RETURNING
        "id",
        "email",
        "role"::text AS "role",
        "branchId",
        "isActive",
        "passwordResetRequired"
    `;
    const user = users[0];

    return { action: 'updated', ...user } satisfies SafeOwnerOutput;
  } finally {
    await prisma.$disconnect();
  }
}

bootstrapOwner()
  .then((result) => {
    console.log(JSON.stringify(result, null, 2));
  })
  .catch((error) => {
    const message = error instanceof Error ? error.message : 'bootstrap-owner failed';
    console.error(message);
    process.exit(1);
  });
