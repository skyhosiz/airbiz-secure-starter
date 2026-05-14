// RTE: MFA TOTP code generation helpers for E2E assertions.
// Boundary: generated TOTP values stay in memory and are never logged.
import { generate } from '../../../../api/node_modules/otplib';

export async function generateTotpCode(secret: string) {
  return generate({ secret, strategy: 'totp' });
}

export function makeInvalidTotpCode(validCode: string) {
  const nextValue = (Number(validCode) + 1) % 1_000_000;
  const invalidCode = nextValue.toString().padStart(6, '0');

  return invalidCode === validCode ? '000000' : invalidCode;
}
