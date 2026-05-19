// RTE: Defines data shapes consumed by the staff job detail page.
// Boundary: types only; must not fetch, render JSX, or own business rules.
export type JobDetail = {
  id: string;
  status: string;
  serviceType: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  technicianNotes: string | null;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
  airconUnit: {
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    btu: number | null;
  } | null;
  technician: {
    fullName: string;
  } | null;
  _count: {
    photos: number;
  };
};
