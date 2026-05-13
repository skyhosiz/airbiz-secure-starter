// RTE: Shared assertions for payment slip storage hardening E2E.
// Boundary: storage-key safety assertions only.
import { expect } from '@playwright/test';

export function expectOpaqueSlipObjectKey(objectKey: string, invoiceId: string, originalFileName: string) {
  expect(objectKey).toMatch(/^payment-slips\/[a-f0-9]{24}\/[0-9a-f-]{36}-[a-f0-9]{16}\.(jpg|png|webp)$/);
  expect(objectKey).not.toContain(invoiceId);
  expect(objectKey).not.toContain(originalFileName);
  expect(objectKey).not.toContain('..');
  expect(objectKey).not.toContain('\\');
  expect(objectKey).not.toContain(':');
  expect(objectKey).not.toContain('data:');
}
