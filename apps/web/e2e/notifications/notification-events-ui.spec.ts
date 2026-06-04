// RTE: Verifies the protected notification events metadata UI.
// Boundary: UI read-only proof only; no sending, retrying, processing, or status mutation.
import { expect, test } from '@playwright/test';
import { authenticateBrowserContext } from '../helpers/auth';
import { expectNoSensitiveEventText } from '../helpers/notification-events-api-auth/assertions';
import {
  cleanupNotificationEventsApiAuthFixtures,
  setupNotificationEventsApiAuthFixtures,
} from '../helpers/notification-events-api-auth';
import { getNotificationEventsApiAuthFixturesOrSkip } from '../helpers/notification-events-api-auth/state';

const PAGE_PATH = '/notifications/events';
const REDIRECT_PATTERN = /\/login\?redirectTo=%2Fnotifications%2Fevents|\/login\?redirectTo=\/notifications\/events/;

test.describe.configure({ mode: 'serial' });

test.beforeAll(setupNotificationEventsApiAuthFixtures);
test.afterAll(cleanupNotificationEventsApiAuthFixtures);

test('public users are redirected from the notification events UI', async ({ page }) => {
  await page.goto(PAGE_PATH);
  await expect(page).toHaveURL(REDIRECT_PATTERN);
});

test('non owner/admin users see access denied and no event rows', async ({ page, context, request }) => {
  const fixtures = getNotificationEventsApiAuthFixturesOrSkip();
  await authenticateBrowserContext(request, context, fixtures.technicianCredentials);
  await page.goto(PAGE_PATH);
  await expect(page.getByTestId('notification-events-denied')).toBeVisible();
  await expect(page.getByTestId('notification-event-row')).toHaveCount(0);
});

test('owner can view branch-scoped sanitized notification event metadata', async ({ page, context, request }) => {
  const fixtures = getNotificationEventsApiAuthFixturesOrSkip();
  await authenticateBrowserContext(request, context, fixtures.ownerCredentials);
  await page.goto(PAGE_PATH);
  await expect(page.getByTestId('notification-events-page')).toBeVisible();
  await expect(page.getByText('ไม่ใช่หลักฐานการส่ง LINE หรือหลักฐานการชำระเงิน')).toBeVisible();
  await expect(page.getByTestId('notification-event-row').filter({ hasText: fixtures.branchAEvent.id })).toHaveCount(1);
  await expect(page.getByTestId('notification-event-row').filter({ hasText: fixtures.branchAOldEvent.id })).toHaveCount(1);
  await expect(page.getByText(fixtures.branchBEvent.id)).toHaveCount(0);
  const notificationContent = page.locator('.page-stack');
  await expect(notificationContent.locator('form')).toHaveCount(0);
  await expect(notificationContent.getByRole('button')).toHaveCount(0);
  expectNoSensitiveEventText((await page.locator('body').innerText()) ?? '');
});

test('admin can view notification event metadata', async ({ page, context, request }) => {
  const fixtures = getNotificationEventsApiAuthFixturesOrSkip();
  await authenticateBrowserContext(request, context, fixtures.adminCredentials);
  await page.goto(PAGE_PATH);
  await expect(page.getByTestId('notification-events-page')).toBeVisible();
  await expect(page.getByTestId('notification-event-row')).toHaveCount(2);
});
