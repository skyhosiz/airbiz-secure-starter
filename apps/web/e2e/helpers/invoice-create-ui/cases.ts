import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { signIn } from './auth';
import { getFixturesOrSkip } from './state';

type CaseContext = {
  context: BrowserContext;
  page: Page;
  request: APIRequestContext;
};

export async function ownerCanSeeCreateInvoiceForm({ context, page, request }: CaseContext) {
  const { ownerCredentials, createJobId } = getFixturesOrSkip();
  await signIn(request, context, ownerCredentials);

  await page.goto(`/jobs/${createJobId}`);

  await expect(page.getByRole('heading', { name: 'Invoice' })).toBeVisible();
  await expect(page.getByTestId('create-invoice-form')).toBeVisible();
  await expect(page.getByTestId('create-invoice-submit')).toBeVisible();
}

export async function ownerCanCreateInvoiceFromJobDetail({ context, page, request }: CaseContext) {
  const { ownerCredentials, createJobId } = getFixturesOrSkip();
  await signIn(request, context, ownerCredentials);

  await page.goto(`/jobs/${createJobId}`);
  await page.getByLabel('Subtotal').fill('1000');
  await page.getByLabel('Tax').fill('70');
  await page.getByLabel('Due date').fill('2026-05-31');
  await page.getByTestId('create-invoice-submit').click();

  await expect(page).toHaveURL(/\/invoices\/[^/]+$/);
  await expect(page.getByText('ISSUED', { exact: true })).toBeVisible();
  const invoiceSummary = page.locator('section.card').filter({ has: page.getByRole('heading', { name: 'Invoice summary' }) });
  await expect(invoiceSummary.getByText(/1,070\.00/)).toBeVisible();
}

export async function existingInvoiceHidesCreateForm({ context, page, request }: CaseContext) {
  const { ownerCredentials, createJobId } = getFixturesOrSkip();
  await signIn(request, context, ownerCredentials);

  await page.goto(`/jobs/${createJobId}`);

  await expect(page.getByTestId('create-invoice-form')).toHaveCount(0);
  await expect(page.getByTestId('view-invoice-link')).toBeVisible();
}

export async function dispatcherCannotSeeInvoiceCreationAction({ context, page, request }: CaseContext) {
  const { dispatcherCredentials, existingInvoiceJobId, existingInvoiceNumber } = getFixturesOrSkip();
  await signIn(request, context, dispatcherCredentials);

  await page.goto(`/jobs/${existingInvoiceJobId}`);

  await expect(page).toHaveURL(new RegExp(`/jobs/${existingInvoiceJobId}$`));
  await expect(page.getByRole('heading', { name: 'Invoice' })).toBeVisible();
  await expect(page.getByTestId('create-invoice-form')).toHaveCount(0);
  await expect(page.getByTestId('view-invoice-link')).toHaveCount(0);
  await expect(page.getByText(existingInvoiceNumber)).toHaveCount(0);
  await expect(page.getByText('Invoice creation is available to owner and admin accounts.')).toBeVisible();
}
