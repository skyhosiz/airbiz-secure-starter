// RTE: Defines the job detail data shape used by the technician job detail route.
// Boundary: route-local types only; must not fetch, render JSX, or own state.
export type TechnicianJobDetail = {
  id: string;
  status: string;
  serviceType: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  problemSummary: string | null;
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
  };
  photos?: Array<{
    id: string;
    objectKey: string;
    photoType: string;
    createdAt: string;
  }>;
};
