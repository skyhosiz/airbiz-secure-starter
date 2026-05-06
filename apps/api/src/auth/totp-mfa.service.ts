// RTE: Generates, verifies, encrypts, and decrypts TOTP MFA secrets for OWNER/ADMIN auth.
// Boundary: TOTP and encryption primitives only; user lookup, role checks, cookies, and HTTP responses stay elsewhere.
import { Injectable } from '@nestjs/common';
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';
import { generateSecret, generateURI, verify } from 'otplib';

const TOTP_ISSUER = 'Airbiz';
const TOTP_DIGITS = 6;
const TOTP_PERIOD_SECONDS = 30;
const TOTP_SECRET_BYTES = 20;
const TOTP_EPOCH_TOLERANCE_SECONDS = 30;
const ENCRYPTION_VERSION = 'v1';
const AES_256_GCM_ALGORITHM = 'aes-256-gcm';
const AES_256_GCM_KEY_BYTES = 32;
const AES_GCM_IV_BYTES = 12;

type EncryptedSecretParts = {
  iv: Buffer;
  tag: Buffer;
  ciphertext: Buffer;
};

function readEncryptionKey() {
  const rawKey = process.env.MFA_TOTP_ENCRYPTION_KEY?.trim() ?? '';
  const key = Buffer.from(rawKey, 'base64');

  if (key.length !== AES_256_GCM_KEY_BYTES) {
    throw new Error('MFA TOTP encryption configuration unavailable');
  }

  return key;
}

function normalizeTotpCode(totpCode: string) {
  return totpCode.trim();
}

function normalizeTotpSecret(secret: string) {
  return secret.replace(/\s+/g, '').toUpperCase();
}

function isTotpCodeShape(totpCode: string) {
  return /^[0-9]{6}$/.test(normalizeTotpCode(totpCode));
}

function serializeEncryptedSecret(parts: EncryptedSecretParts) {
  return [
    ENCRYPTION_VERSION,
    parts.iv.toString('base64url'),
    parts.tag.toString('base64url'),
    parts.ciphertext.toString('base64url'),
  ].join(':');
}

function parseEncryptedSecret(value: string): EncryptedSecretParts | null {
  const [version, iv, tag, ciphertext] = value.split(':');

  if (version !== ENCRYPTION_VERSION || !iv || !tag || !ciphertext) {
    return null;
  }

  return {
    iv: Buffer.from(iv, 'base64url'),
    tag: Buffer.from(tag, 'base64url'),
    ciphertext: Buffer.from(ciphertext, 'base64url'),
  };
}

@Injectable()
export class TotpMfaService {
  createSetup(email: string) {
    const secret = generateSecret({ length: TOTP_SECRET_BYTES });
    const otpauthUrl = generateURI({
      issuer: TOTP_ISSUER,
      label: email,
      secret,
      strategy: 'totp',
      digits: TOTP_DIGITS,
      period: TOTP_PERIOD_SECONDS,
    });

    return { secret, otpauthUrl };
  }

  async verifySecret(secret: string, totpCode: string) {
    const normalizedSecret = normalizeTotpSecret(secret);
    const normalizedCode = normalizeTotpCode(totpCode);

    if (!normalizedSecret || !isTotpCodeShape(normalizedCode)) {
      return false;
    }

    try {
      const result = await verify({
        secret: normalizedSecret,
        token: normalizedCode,
        strategy: 'totp',
        digits: TOTP_DIGITS,
        period: TOTP_PERIOD_SECONDS,
        epochTolerance: TOTP_EPOCH_TOLERANCE_SECONDS,
      });

      return result.valid;
    } catch {
      return false;
    }
  }

  encryptSecret(secret: string) {
    const normalizedSecret = normalizeTotpSecret(secret);
    const key = readEncryptionKey();
    const iv = randomBytes(AES_GCM_IV_BYTES);
    const cipher = createCipheriv(AES_256_GCM_ALGORITHM, key, iv);
    const ciphertext = Buffer.concat([cipher.update(normalizedSecret, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();

    return serializeEncryptedSecret({ iv, tag, ciphertext });
  }

  decryptSecret(encryptedSecret: string) {
    const parts = parseEncryptedSecret(encryptedSecret);

    if (!parts) {
      throw new Error('invalid encrypted MFA secret');
    }

    const key = readEncryptionKey();
    const decipher = createDecipheriv(AES_256_GCM_ALGORITHM, key, parts.iv);
    decipher.setAuthTag(parts.tag);

    return Buffer.concat([decipher.update(parts.ciphertext), decipher.final()]).toString('utf8');
  }

  async verifyEncryptedSecret(encryptedSecret: string, totpCode: string) {
    try {
      return await this.verifySecret(this.decryptSecret(encryptedSecret), totpCode);
    } catch {
      return false;
    }
  }
}
