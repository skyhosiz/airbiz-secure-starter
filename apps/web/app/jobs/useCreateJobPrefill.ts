// RTE: Applies `/jobs` prefill intent only after branch-scoped relation options load.
// Boundary: prefill orchestration only; manual form state and submit flow stay in useCreateJobForm.
'use client';

import { useEffect, useRef } from 'react';
import type { CreateJobFormState, CreateJobPrefillIntent, JobCustomerRelations } from './create-job.types';

type CreateJobPrefillCallbacks = {
  loadPrefillRelations: (customerId: string) => Promise<JobCustomerRelations | null>;
  applyPrefill: (prefill: Pick<CreateJobFormState, 'customerId' | 'serviceLocationId' | 'airconUnitId'>) => void;
};

function selectValidPrefill(prefill: CreateJobPrefillIntent, relations: JobCustomerRelations) {
  const serviceLocationId =
    prefill.serviceLocationId && relations.serviceLocations.some((location) => location.id === prefill.serviceLocationId)
      ? prefill.serviceLocationId
      : '';
  const airconUnitId =
    serviceLocationId &&
    prefill.airconUnitId &&
    relations.airconUnits.some((unit) => unit.id === prefill.airconUnitId && unit.serviceLocationId === serviceLocationId)
      ? prefill.airconUnitId
      : '';

  return { customerId: relations.customer.id, serviceLocationId, airconUnitId };
}

export function useCreateJobPrefill(prefill: CreateJobPrefillIntent | undefined, callbacks: CreateJobPrefillCallbacks) {
  const hasApplied = useRef(false);

  useEffect(() => {
    if (hasApplied.current || !prefill?.customerId) return;
    hasApplied.current = true;

    callbacks.loadPrefillRelations(prefill.customerId).then((relations) => {
      if (!relations) return;
      callbacks.applyPrefill(selectValidPrefill(prefill, relations));
    });
  }, [callbacks, prefill]);
}
