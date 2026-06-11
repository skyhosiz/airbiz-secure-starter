// RTE: Initial client state for dependent create-job option loading.
// Boundary: constants only; hooks own state transitions.
import type { CustomerRelationsState, CustomerSearchState } from './create-job.types';

export const INITIAL_SEARCH: CustomerSearchState = {
  query: '',
  isLoading: false,
  hasSearched: false,
  error: null,
  limit: 20,
};

export const INITIAL_RELATIONS: CustomerRelationsState = {
  isLoading: false,
  error: null,
  loadedCustomerId: null,
};
