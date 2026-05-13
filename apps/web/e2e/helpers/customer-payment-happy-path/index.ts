// RTE: Domain facade for customer payment portal happy-path E2E fixtures.
// Boundary: exposes scenario fixture API only; internals stay inside this folder.
export type { CustomerPaymentHappyPathStaffInvoiceResponse } from './types';
export { getCustomerPaymentHappyPathFixturesOrSkip } from './state';
export { setupCustomerPaymentHappyPathFixtures } from './setup';
export { cleanupCustomerPaymentHappyPathFixtures } from './cleanup';
export { findCustomerPaymentHappyPathState, recordCustomerPaymentHappyPathPaymentId } from './queries';
export { expectNoUnsafePublicText } from './assertions';
