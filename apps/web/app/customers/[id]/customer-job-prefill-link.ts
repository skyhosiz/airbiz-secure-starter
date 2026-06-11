// RTE: Builds customer-detail links into the create-job form with known relation context.
// Boundary: URL construction only; jobs page must still validate IDs through branch-scoped options.
type CustomerJobPrefillLinkInput = {
  customerId: string;
  serviceLocationId?: string;
  airconUnitId?: string;
};

export function buildCustomerJobPrefillHref({ customerId, serviceLocationId, airconUnitId }: CustomerJobPrefillLinkInput) {
  const params = new URLSearchParams({ customerId });
  if (serviceLocationId) params.set('serviceLocationId', serviceLocationId);
  if (airconUnitId) params.set('airconUnitId', airconUnitId);
  return `/jobs?${params.toString()}`;
}
