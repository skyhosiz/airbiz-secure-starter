// RTE: Defines shared types for the jobs feature create-job form contract.
// Boundary: types only; must not contain React state, rendering, derived option logic, or API calls.
export type CreateJobResult = {
  id: string;
  serviceType: string;
  status: string;
};

export type JobCustomerOption = {
  id: string;
  branchId: string;
  fullName: string;
  phone: string;
};

export type JobServiceLocationOption = {
  id: string;
  customerId: string;
  label: string;
  addressLine1: string;
};

export type JobAirconUnitOption = {
  id: string;
  customerId: string;
  serviceLocationId: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  btu: number | null;
};

export type JobTechnicianOption = {
  id: string;
  fullName: string;
};

export type JobFormBootstrap = {
  technicians: JobTechnicianOption[];
};

export type JobFormOptions = {
  customers: JobCustomerOption[];
  serviceLocations: JobServiceLocationOption[];
  airconUnits: JobAirconUnitOption[];
  technicians: JobTechnicianOption[];
};

export type JobCustomerSearchResult = {
  customers: JobCustomerOption[];
  limit: number;
};

export type JobCustomerRelations = {
  customer: JobCustomerOption;
  serviceLocations: JobServiceLocationOption[];
  airconUnits: JobAirconUnitOption[];
};

export type CreateJobFormState = {
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string;
  technicianId: string;
  serviceType: string;
  scheduledStart: string;
};

export type CreateJobPrefillIntent = {
  customerId?: string;
  serviceLocationId?: string;
  airconUnitId?: string;
};

export type CustomerSearchState = {
  query: string;
  isLoading: boolean;
  hasSearched: boolean;
  error: string | null;
  limit: number;
};

export type CustomerRelationsState = {
  isLoading: boolean;
  error: string | null;
  loadedCustomerId: string | null;
};

export type CreateJobPayload = {
  branchId: string | undefined;
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string | undefined;
  technicianId: string;
  serviceType: string;
  scheduledStart: string;
};
