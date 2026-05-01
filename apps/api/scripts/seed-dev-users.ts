// RTE: Seeds local dev/test auth users for positive auth smoke tests.
// Boundary: dev/test database seeding only; refuses production and must not print passwords or password hashes.
import { PrismaClient, UserRole } from '@prisma/client';
import { hashPassword } from '../src/auth/password-hash';

type SeedUserInput = {
  email: string;
  fullName: string;
  password: string;
  role: 'OWNER' | 'ADMIN' | 'DISPATCHER' | 'TECHNICIAN';
};

const DEV_TEST_BRANCH_NAME = 'AirBiz Dev/Test Branch';
const PLACEHOLDER_PASSWORD_PATTERNS = ['replace-with', 'placeholder', 'changeme', 'change-me', 'example'];

function requireEnv(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

function assertSeedPasswordValue(name: string, value: string) {
  const trimmedValue = value.trim();
  const normalizedValue = trimmedValue.toLowerCase();

  if (!trimmedValue) {
    throw new Error(`${name} is required`);
  }

  if (
    (trimmedValue.startsWith('<') && trimmedValue.endsWith('>')) ||
    PLACEHOLDER_PASSWORD_PATTERNS.some((pattern) => normalizedValue.includes(pattern))
  ) {
    throw new Error(`${name} contains a placeholder value`);
  }

  return trimmedValue;
}

function requireSeedPasswordEnv(name: string) {
  const value = process.env[name];

  if (value === undefined) {
    throw new Error(`${name} is required`);
  }

  return assertSeedPasswordValue(name, value);
}

function readOptionalSeedPair(emailName: string, passwordName: string) {
  const email = process.env[emailName]?.trim();
  const passwordValue = process.env[passwordName];
  const password = passwordValue === undefined ? undefined : assertSeedPasswordValue(passwordName, passwordValue);

  if (email && !password) {
    throw new Error(`${passwordName} is required when ${emailName} is set`);
  }

  if (password && !email) {
    throw new Error(`${emailName} is required when ${passwordName} is set`);
  }

  if (!email || !password) {
    return null;
  }

  return { email, password };
}

function assertNotProduction() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('seed-dev-users refuses to run when NODE_ENV=production');
  }
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

async function upsertSeedUser(prisma: PrismaClient, branchId: string, input: SeedUserInput) {
  const passwordHash = await hashPassword(input.password);
  const email = normalizeEmail(input.email);
  const user = await prisma.user.upsert({
    where: { email },
    update: {
      branchId,
      fullName: input.fullName,
      passwordHash,
      role: input.role,
      isActive: true,
    },
    create: {
      branchId,
      fullName: input.fullName,
      email,
      passwordHash,
      role: input.role,
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      role: true,
      branchId: true,
      isActive: true,
    },
  });

  return user;
}

async function main() {
  assertNotProduction();
  requireEnv('DATABASE_URL');
  const ownerSeed = readOptionalSeedPair('OWNER_EMAIL', 'OWNER_TEMP_PASSWORD');
  const adminSeed = readOptionalSeedPair('ADMIN_EMAIL', 'ADMIN_TEMP_PASSWORD');
  const dispatcherSeed = {
    email: requireEnv('AUTH_SEED_DISPATCHER_EMAIL'),
    password: requireSeedPasswordEnv('AUTH_SEED_DISPATCHER_TEMP_PASSWORD'),
  };
  const technicianSeed = {
    email: requireEnv('AUTH_SEED_TECHNICIAN_EMAIL'),
    password: requireSeedPasswordEnv('AUTH_SEED_TECHNICIAN_TEMP_PASSWORD'),
  };

  const prisma = new PrismaClient();

  try {
    const branch = await prisma.branch.upsert({
      where: { id: 'dev-test-branch' },
      update: { name: DEV_TEST_BRANCH_NAME },
      create: { id: 'dev-test-branch', name: DEV_TEST_BRANCH_NAME },
      select: { id: true },
    });

    const optionalSeedUsers = [
      ownerSeed
        ? upsertSeedUser(prisma, branch.id, {
            email: ownerSeed.email,
            fullName: 'Dev Test Owner',
            password: ownerSeed.password,
            role: UserRole.OWNER,
          })
        : null,
      adminSeed
        ? upsertSeedUser(prisma, branch.id, {
            email: adminSeed.email,
            fullName: 'Dev Test Admin',
            password: adminSeed.password,
            role: UserRole.ADMIN,
          })
        : null,
    ].filter((seedUser): seedUser is Promise<Awaited<ReturnType<typeof upsertSeedUser>>> => Boolean(seedUser));

    const users = await Promise.all([
      ...optionalSeedUsers,
      upsertSeedUser(prisma, branch.id, {
        email: dispatcherSeed.email,
        fullName: 'Dev Test Dispatcher',
        password: dispatcherSeed.password,
        role: UserRole.DISPATCHER,
      }),
      upsertSeedUser(prisma, branch.id, {
        email: technicianSeed.email,
        fullName: 'Dev Test Technician',
        password: technicianSeed.password,
        role: UserRole.TECHNICIAN,
      }),
    ]);

    console.log(JSON.stringify({ users }, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : 'seed-dev-users failed';
  console.error(message);
  process.exit(1);
});
