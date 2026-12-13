// RTE: Normalizes create-job prefill intent from `/jobs` query params.
// Boundary: parsing only; validity must be checked against branch-scoped form options.
import type { CreateJobPrefillIntent } from './create-job.types';

type CreateJobSearchParams = Record<string, string | string[] | undefined> | undefined;

function firstSearchValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function cleanSearchValue(value: string | string[] | undefined) {
  const cleaned = firstSearchValue(value)?.trim();
  return cleaned ? cleaned : undefined;
}

export function parseCreateJobPrefill(searchParams: CreateJobSearchParams): CreateJobPrefillIntent | undefined {
  const prefill = {
    customerId: cleanSearchValue(searchParams?.customerId),
    serviceLocationId: cleanSearchValue(searchParams?.serviceLocationId),
    airconUnitId: cleanSearchValue(searchParams?.airconUnitId),
  };

  return prefill.customerId || prefill.serviceLocationId || prefill.airconUnitId ? prefill : undefined;
}
