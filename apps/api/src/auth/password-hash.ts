// RTE: Provides the single password hashing boundary for API auth using Argon2id PHC strings.
// Boundary: hash/verify helpers only; does not fetch users, create sessions, log secrets, or enforce routes.
import * as argon2 from 'argon2';

export const PASSWORD_HASH_PREFIX = '$argon2id$';

const ARGON2ID_OPTIONS = Object.freeze({
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
});

export function isSupportedPasswordHash(passwordHash: string) {
  return passwordHash.startsWith(PASSWORD_HASH_PREFIX);
}

export async function hashPassword(password: string) {
  const passwordHash = await argon2.hash(password, ARGON2ID_OPTIONS);

  if (!isSupportedPasswordHash(passwordHash)) {
    throw new Error('password hash did not use Argon2id PHC format');
  }

  return passwordHash;
}

export async function verifyPasswordHash(password: string, passwordHash: string) {
  if (!isSupportedPasswordHash(passwordHash)) {
    return false;
  }

  try {
    return await argon2.verify(passwordHash, password);
  } catch {
    return false;
  }
}
