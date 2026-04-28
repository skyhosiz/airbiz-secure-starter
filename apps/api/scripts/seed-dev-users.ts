// RTE: Seeds local dev/test auth users for positive auth smoke tests.
// Boundary: dev/test database seeding only; refuses production and must not print passwords or password hashes.
import { PrismaClient, UserRole } from '@prisma/client';
import { hashPassword } from '../src/auth/password-hash';

type SeedUserInput = {
  email: string;
  fullName: string;
  password: string;
  role: 'DISPATCHER' | 'TECHNICIAN';
};

const DEV_TEST_BRANCH_NAME = 'AirBiz Dev/Test Branch';

function requireEnv(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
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
    },
  });

  return user;
}

async function main() {
  assertNotProduction();
  requireEnv('DATABASE_URL');

  const prisma = new PrismaClient();

  try {
    const branch = await prisma.branch.upsert({
      where: { id: 'dev-test-branch' },
      update: { name: DEV_TEST_BRANCH_NAME },
      create: { id: 'dev-test-branch', name: DEV_TEST_BRANCH_NAME },
      select: { id: true },
    });

    const users = await Promise.all([
      upsertSeedUser(prisma, branch.id, {
        email: requireEnv('AUTH_SEED_DISPATCHER_EMAIL'),
        fullName: 'Dev Test Dispatcher',
        password: requireEnv('AUTH_SEED_DISPATCHER_TEMP_PASSWORD'),
        role: UserRole.DISPATCHER,
      }),
      upsertSeedUser(prisma, branch.id, {
        email: requireEnv('AUTH_SEED_TECHNICIAN_EMAIL'),
        fullName: 'Dev Test Technician',
        password: requireEnv('AUTH_SEED_TECHNICIAN_TEMP_PASSWORD'),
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
