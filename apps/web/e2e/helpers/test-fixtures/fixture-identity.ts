import { randomBytes } from 'node:crypto';

export function uniqueRandomSuffix() {
  return `${Date.now()}-${randomBytes(6).toString('hex')}`;
}

export function uniqueThaiMobileNumber() {
  return `08${Math.floor(10000000 + Math.random() * 90000000)}`;
}
