// RTE: Reset-required auth audit log assertions.
// Boundary: test-only metadata checks; must not expose passwords, cookies, sessions, or headers.
import { expect } from '@playwright/test';
import { createPrismaClient } from '../self-contained-fixtures';
import { RESET_AUDIT_ACTION_LIST, RESET_AUDIT_ACTIONS } from './constants';
import type { PrismaClientLike } from './prisma-types';
import type { AuditLogRow, ResetAuditFixture } from './types';

const FORBIDDEN_AUDIT_KEY_PARTS = [
  'email',
  'currentpassword',
  'newpassword',
  'password',
  'passwordhash',
  'cookie',
  'session',
  'token',
  'header',
  'requestbody',
  'body',
] as const;

export async function readResetAuditRows(userId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.auditLog.findMany({
      where: { entityType: 'User', entityId: userId, action: { in: RESET_AUDIT_ACTION_LIST } },
      select: { action: true, entityType: true, entityId: true, userId: true, metadataJson: true },
      orderBy: { createdAt: 'asc' },
    });
  } finally {
    await prisma.$disconnect();
  }
}

export function requireAuditRow<TAction extends string>(rows: AuditLogRow[], action: TAction) {
  const row = rows.find((candidate) => candidate.action === action);

  if (!row) {
    throw new Error(`missing reset audit action: ${action}`);
  }

  return row;
}

export function requireAuditMetadata(row: AuditLogRow) {
  expect(row.metadataJson, `${row.action} metadata should exist`).toBeTruthy();
  expect(Array.isArray(row.metadataJson), `${row.action} metadata should not be an array`).toBeFalsy();
  expect(typeof row.metadataJson, `${row.action} metadata should be an object`).toBe('object');

  return row.metadataJson as Record<string, unknown>;
}

function collectMetadataKeys(value: unknown): string[] {
  if (!value || typeof value !== 'object') {
    return [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((entry) => collectMetadataKeys(entry));
  }

  return Object.entries(value as Record<string, unknown>).flatMap(([key, nestedValue]) => [
    key,
    ...collectMetadataKeys(nestedValue),
  ]);
}

export function expectWhitelistOnlyMetadata(metadata: Record<string, unknown>, expectedKeys: string[]) {
  expect(Object.keys(metadata).sort()).toEqual([...expectedKeys].sort());
}

export function expectSafeAuditMetadata(metadata: Record<string, unknown>, fixture: ResetAuditFixture) {
  const metadataText = JSON.stringify(metadata).toLowerCase();
  const metadataKeys = collectMetadataKeys(metadata).map((key) => key.toLowerCase().replace(/[^a-z0-9]/g, ''));

  expect(metadataText.includes(fixture.email.toLowerCase()), 'audit metadata must not contain full email').toBeFalsy();
  expect(metadataText.includes(fixture.temporaryPassword.toLowerCase()), 'audit metadata must not contain current/temp password').toBeFalsy();
  expect(metadataText.includes(fixture.newPassword.toLowerCase()), 'audit metadata must not contain new password').toBeFalsy();

  for (const keyPart of FORBIDDEN_AUDIT_KEY_PARTS) {
    expect(metadataKeys.some((key) => key.includes(keyPart)), `audit metadata must not contain key part ${keyPart}`).toBeFalsy();
  }
}

export function expectResetAuditRow(row: AuditLogRow, fixture: ResetAuditFixture) {
  expect(row.entityType).toBe('User');
  expect(row.entityId).toBe(fixture.userId);
  expect(row.userId).toBeNull();
}

export function expectResetAuditRowsSafe(rows: AuditLogRow[], fixture: ResetAuditFixture) {
  const challengeMetadata = requireAuditMetadata(requireAuditRow(rows, RESET_AUDIT_ACTIONS.loginChallenge));
  expectWhitelistOnlyMetadata(challengeMetadata, ['role', 'resetRequired', 'resetExpired']);
  expect(challengeMetadata.resetRequired).toBe(true);
  expect(challengeMetadata.resetExpired).toBe(false);
  expectSafeAuditMetadata(challengeMetadata, fixture);
}
