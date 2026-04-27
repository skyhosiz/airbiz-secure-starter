// RTE: Provides customer-detail-specific display formatters that are not shared job utilities.
// Boundary: pure formatting only; must not fetch, render JSX, or own state.
import type { ServiceLocation } from './customer-detail.types';

export function formatServiceLocationArea(location: ServiceLocation) {
  return [location.district, location.province, location.postalCode].filter(Boolean).join(' ') || '-';
}
