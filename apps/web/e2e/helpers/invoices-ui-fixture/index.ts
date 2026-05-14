// RTE: Domain facade for staff invoice UI payment review E2E fixtures.
// Boundary: exposes scenario fixture API only; internals stay inside this folder.
export { cleanupInvoicesUiFixtures, teardownInvoicesUiFixtures } from './cleanup';
export { setupInvoicesUiFixtures } from './setup';
export { getInvoicesUiFixturesOrSkip, skipInvoicesUiIfSetupBlocked } from './state';
export { signInAsInvoiceUiAccountant, uploadInvoiceUiSlip } from './actions';
export { createStoredInvoiceUiSlipPayment, findLatestInvoiceUiPayment } from './queries';
export {
  accountantCanOpenInvoiceListAndDetail,
  invoicesRedirectUnauthenticatedUsersToLogin,
  invoicesShowAccessDeniedForTechnicianUsers,
  paymentSlipUploadRejectsInvalidMimeAndCrossBranchAccess,
  paymentSlipUploadRejectsUnauthenticatedAndTechnicianUsers,
  staffCanRejectPaymentWhileInvoiceRemainsIssued,
  staffCanUploadSlipImageAndVerifyPayment,
} from './cases';
