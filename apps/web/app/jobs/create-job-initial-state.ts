// RTE: Defines the initial create-job form state shared by hook reset paths.
// Boundary: constant only; no React state, API calls, or rendering.
import type { CreateJobFormState } from './create-job.types';

export const INITIAL_CREATE_JOB_FORM_STATE: CreateJobFormState = {
  customerId: '',
  serviceLocationId: '',
  airconUnitId: '',
  technicianId: '',
  serviceType: 'cleaning',
  scheduledStart: '',
};
