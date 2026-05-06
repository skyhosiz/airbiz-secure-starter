// RTE: Generates, hashes, counts, and consumes one-time MFA recovery codes for privileged users.
// Boundary: recovery-code lifecycle only; role checks, password checks, cookies, and HTTP responses stay in auth controller/service.
import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { promisify } from 'util';
import { PrismaService } from '../prisma/prisma.service';
import { hashRecoveryCode, verifyRecoveryCodeHash } from './mfa-recovery-code-hash';

const randomBytesAsync = promisify(randomBytes);
const RECOVERY_CODE_COUNT = 10;
const RECOVERY_CODE_GROUPS = 4;
const RECOVERY_CODE_GROUP_LENGTH = 5;
const RECOVERY_CODE_HASH_CONCURRENCY = 2;
const RECOVERY_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const RECOVERY_CODE_RANDOM_BATCH_BYTES = 64;
const RECOVERY_CODE_MAX_RANDOM_VALUE =
  Math.floor(256 / RECOVERY_CODE_ALPHABET.length) * RECOVERY_CODE_ALPHABET.length;

type RecoveryCodeRecord = {
  id: string;
  codeHash: string;
};

export function normalizeRecoveryCode(code: string) {
  return code.replace(/[\s-]+/g, '').toUpperCase();
}

function isRecoveryCodeShape(code: string) {
  return new RegExp(`^[2-9A-HJ-NP-Z]{${RECOVERY_CODE_GROUPS * RECOVERY_CODE_GROUP_LENGTH}}$`).test(
    normalizeRecoveryCode(code),
  );
}

async function generateNormalizedRecoveryCode() {
  const chars: string[] = [];

  while (chars.length < RECOVERY_CODE_GROUPS * RECOVERY_CODE_GROUP_LENGTH) {
    const bytes = await randomBytesAsync(RECOVERY_CODE_RANDOM_BATCH_BYTES);

    for (const byte of bytes) {
      if (byte >= RECOVERY_CODE_MAX_RANDOM_VALUE) {
        continue;
      }

      chars.push(RECOVERY_CODE_ALPHABET[byte % RECOVERY_CODE_ALPHABET.length]);

      if (chars.length === RECOVERY_CODE_GROUPS * RECOVERY_CODE_GROUP_LENGTH) {
        break;
      }
    }
  }

  return chars.join('');
}

function formatRecoveryCode(normalizedCode: string) {
  const groups: string[] = [];

  for (let index = 0; index < normalizedCode.length; index += RECOVERY_CODE_GROUP_LENGTH) {
    groups.push(normalizedCode.slice(index, index + RECOVERY_CODE_GROUP_LENGTH));
  }

  return groups.join('-');
}

async function mapWithBoundedConcurrency<TInput, TOutput>(
  values: TInput[],
  concurrency: number,
  mapper: (value: TInput) => Promise<TOutput>,
) {
  const results: TOutput[] = [];

  for (let index = 0; index < values.length; index += concurrency) {
    const batch = values.slice(index, index + concurrency);
    results.push(...(await Promise.all(batch.map((value) => mapper(value)))));
  }

  return results;
}

@Injectable()
export class MfaRecoveryCodesService {
  constructor(private readonly prisma: PrismaService) {}

  async generateForUser(userId: string) {
    const normalizedCodes: string[] = [];
    const seenCodes = new Set<string>();

    while (normalizedCodes.length < RECOVERY_CODE_COUNT) {
      const code = await generateNormalizedRecoveryCode();

      if (seenCodes.has(code)) {
        continue;
      }

      seenCodes.add(code);
      normalizedCodes.push(code);
    }

    // Recovery codes are crypto-generated and high entropy, so these Argon2id
    // hashes use bounded concurrency to avoid event-loop stalls or memory spikes.
    const codeHashes = await mapWithBoundedConcurrency(
      normalizedCodes,
      RECOVERY_CODE_HASH_CONCURRENCY,
      hashRecoveryCode,
    );

    await this.prisma.$transaction([
      this.prisma.mfaRecoveryCode.deleteMany({ where: { userId } }),
      this.prisma.mfaRecoveryCode.createMany({
        data: codeHashes.map((codeHash) => ({ userId, codeHash })),
      }),
    ]);

    return {
      recoveryCodes: normalizedCodes.map(formatRecoveryCode),
      unusedCount: RECOVERY_CODE_COUNT,
    };
  }

  async getUnusedCount(userId: string) {
    return this.prisma.mfaRecoveryCode.count({
      where: {
        userId,
        usedAt: null,
      },
    });
  }

  async consumeValidCode(userId: string, recoveryCode: string) {
    if (!isRecoveryCodeShape(recoveryCode)) {
      return false;
    }

    const normalizedCode = normalizeRecoveryCode(recoveryCode);
    const recoveryCodes = await this.prisma.mfaRecoveryCode.findMany({
      where: {
        userId,
        usedAt: null,
      },
      select: {
        id: true,
        codeHash: true,
      },
    });

    if (recoveryCodes.length === 0) {
      return false;
    }

    const verificationResults = await mapWithBoundedConcurrency(
      recoveryCodes,
      RECOVERY_CODE_HASH_CONCURRENCY,
      async (record: RecoveryCodeRecord) => ({
        id: record.id,
        isValid: await verifyRecoveryCodeHash(normalizedCode, record.codeHash),
      }),
    );
    const matchedCode = verificationResults.find((result) => result.isValid);

    if (!matchedCode) {
      return false;
    }

    const updated = await this.prisma.mfaRecoveryCode.updateMany({
      where: {
        id: matchedCode.id,
        userId,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    return updated.count === 1;
  }
}
