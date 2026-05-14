// RTE: Verifies invoice reminder dry-run auth, branch scope, and sanitized output.
// Boundary: API proof only; does not call LINE APIs, persist queues, or verify payments.
import { test } from '@playwright/test';
import {
  adminCanDryRunInvoiceReminders,
  cleanupRemindersApiAuthFixtures,
  ownerCanDryRunInvoiceRemindersWithBranchScope,
  ownerCanDryRunJobRemindersWithBranchScope,
  rejectUnauthenticatedAndTechnicianReminderDryRuns,
  setupRemindersApiAuthFixtures,
} from '../helpers/reminders-api-auth';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await setupRemindersApiAuthFixtures();
});

test.afterAll(async () => {
  await cleanupRemindersApiAuthFixtures();
});

test('reminder dry-run rejects unauthenticated and technician requests', async ({ request }) => {
  await rejectUnauthenticatedAndTechnicianReminderDryRuns(request);
});

test('owner can dry-run invoice reminders with branch scope and sanitized recipients', async ({ request }) => {
  await ownerCanDryRunInvoiceRemindersWithBranchScope(request);
});

test('owner can dry-run job reminders with branch scope and sanitized recipients', async ({ request }) => {
  await ownerCanDryRunJobRemindersWithBranchScope(request);
});

test('admin can dry-run invoice reminders', async ({ request }) => {
  await adminCanDryRunInvoiceReminders(request);
});
