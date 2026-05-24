// RTE: Defines the customer detail data shape used by the customer detail route modules.
// Boundary: route-local types only; must not fetch, render JSX, or own state.
export type ServiceLocation = {
  id: string;
  label: string;
  addressLine1: string;
  addressLine2: string | null;
  district: string | null;
  province: string | null;
  postalCode: string | null;
};

export type CustomerJob = {
  id: string;
  serviceType: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  status: string;
  serviceLocation: {
    label: string;
  };
  technician: {
    fullName: string;
  } | null;
};

export type AirconUnit = {
  id: string;
  serviceLocationId: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  btu: number | null;
  notes: string | null;
  serviceLocation: {
    label: string;
  };
};

export type CustomerDetail = {
  id: string;
  fullName: string;
  phone: string;
  notes: string | null;
};

export type CustomerDetailMetrics = {
  locationCount: number;
  unitCount: number;
  totalJobs: number;
  activeJobCount: number;
  unassignedJobCount: number;
};

export type CustomerDetailSummary = {
  customer: CustomerDetail;
  metrics: CustomerDetailMetrics;
  rowLimit: number;
  locations: ServiceLocation[];
  jobs: CustomerJob[];
  units: AirconUnit[];
};
