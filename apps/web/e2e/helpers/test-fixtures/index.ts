// Playwright fixture facade; no production runtime imports.
export { createIsolatedCustomerFixture, getApiURL } from './customer';
export { createSecondaryTechnicianFixture, deleteSecondaryTechnicianFixture } from './secondary-technician';
export { createIsolatedTechnicianJobFixture } from './technician-job';
export {
  JOB_STATUSES,
  type IsolatedCustomerFixture,
  type IsolatedTechnicianJobFixture,
  type JobStatus,
  type SecondaryTechnicianFixture,
} from './types';
