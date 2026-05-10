// RTE: Generates and hashes bearer tokens for public invoice payment links.
// Boundary: token primitives only; route auth, branch scope, and DTO policy stay in controller/service code.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const PUBLIC_PAYMENT_TOKEN_BYTES = 32;

export function generatePublicPaymentToken() {
  return randomBytes(PUBLIC_PAYMENT_TOKEN_BYTES).toString('base64url');
}

export function hashPublicPaymentToken(token: string) {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export function isPublicPaymentTokenHashMatch(token: string, expectedHash: string) {
  const actualHash = hashPublicPaymentToken(token);
  const actualBuffer = Buffer.from(actualHash, 'hex');
  const expectedBuffer = Buffer.from(expectedHash, 'hex');

  return actualBuffer.length === expectedBuffer.length && timingSafeEqual(actualBuffer, expectedBuffer);
}
