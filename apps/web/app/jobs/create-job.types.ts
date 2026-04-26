// RTE: Defines shared types for the jobs feature create-job form contract.
// Boundary: types only; must not contain React state, rendering, derived option logic, or API calls.
export type CreateJobResult = {
  id: string;
  serviceType: string;
  status: string;
};

export type JobFormOptions = {
  customers: Array<{
    id: string;
    branchId: string;
    fullName: string;
    phone: string;
  }>;
  serviceLocations: Array<{
    id: string;
    customerId: string;
    label: string;
    addressLine1: string;
  }>;
  airconUnits: Array<{
    id: string;
    customerId: string;
    serviceLocationId: string;
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    btu: number | null;
  }>;
  technicians: Array<{
    id: string;
    fullName: string;
  }>;
};

export type CreateJobFormState = {
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string;
  technicianId: string;
  serviceType: string;
  scheduledStart: string;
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
