// RTE: Derives dependent create-job form options and completion flags from current selections.
// Boundary: pure helpers only; must not use React hooks, router refresh, fetch, or mutate form state.
import type { CreateJobFormState, JobFormOptions } from './create-job.types';

export function getCreateJobDerivedOptions(options: JobFormOptions, state: CreateJobFormState) {
  const selectedCustomer = options.customers.find((customer) => customer.id === state.customerId);
  const serviceLocations = options.serviceLocations.filter((location) => location.customerId === state.customerId);
  const airconUnits = options.airconUnits.filter(
    (unit) => unit.customerId === state.customerId && unit.serviceLocationId === state.serviceLocationId,
  );
  const hasSelectedCustomer = Boolean(state.customerId);
  const hasServiceLocations = serviceLocations.length > 0;
  const hasSelectedServiceLocation = Boolean(state.serviceLocationId);
  const hasAirconUnits = airconUnits.length > 0;
  const isServiceLocationDisabled = !hasSelectedCustomer || !hasServiceLocations;
  const isFormComplete = Boolean(
    selectedCustomer?.branchId &&
      state.customerId &&
      state.serviceLocationId &&
      state.technicianId &&
      state.serviceType.trim() &&
      state.scheduledStart,
  );

  return {
    selectedCustomer,
    serviceLocations,
    airconUnits,
    hasServiceLocations,
    hasSelectedServiceLocation,
    hasAirconUnits,
    isServiceLocationDisabled,
    isFormComplete,
  };
}
