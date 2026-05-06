// RTE: Hashes and verifies high-entropy MFA recovery codes with Argon2id PHC strings.
// Boundary: recovery-code hashing only; generation, DB lookup, login flow, and rate limiting stay elsewhere.
import * as argon2 from 'argon2';
import { PASSWORD_HASH_PREFIX } from './password-hash';

const MFA_RECOVERY_CODE_ARGON2ID_OPTIONS = Object.freeze({
  type: argon2.argon2id,
  memoryCost: 8192,
  timeCost: 2,
  parallelism: 1,
});

export function isSupportedRecoveryCodeHash(codeHash: string) {
  return codeHash.startsWith(PASSWORD_HASH_PREFIX);
}

export async function hashRecoveryCode(normalizedCode: string) {
  const codeHash = await argon2.hash(normalizedCode, MFA_RECOVERY_CODE_ARGON2ID_OPTIONS);

  if (!isSupportedRecoveryCodeHash(codeHash)) {
    throw new Error('recovery code hash did not use Argon2id PHC format');
  }

  return codeHash;
}

export async function verifyRecoveryCodeHash(normalizedCode: string, codeHash: string) {
  if (!isSupportedRecoveryCodeHash(codeHash)) {
    return false;
  }

  try {
    return await argon2.verify(codeHash, normalizedCode);
  } catch {
    return false;
  }
}
