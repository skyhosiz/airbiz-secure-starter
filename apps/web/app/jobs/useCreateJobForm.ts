// RTE: Owns create-job client form state, submit flow, reset behavior, and router refresh.
// Boundary: stateful hook only; field rendering stays in CreateJobFormFields and API transport stays in create-job-api.
'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createJob } from './create-job-api';
import { INITIAL_CREATE_JOB_FORM_STATE } from './create-job-initial-state';
import { getCreateJobDerivedOptions } from './create-job-options';
import type { CreateJobFormState, CreateJobResult, JobFormOptions } from './create-job.types';

export function useCreateJobForm(
  options: JobFormOptions,
  callbacks: { onCustomerSelected: (customerId: string) => void; onCustomerCleared: () => void },
) {
  const router = useRouter();
  const [formState, setFormState] = useState<CreateJobFormState>(INITIAL_CREATE_JOB_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<CreateJobResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const derived = getCreateJobDerivedOptions(options, formState);

  function updateField<Key extends keyof CreateJobFormState>(key: Key, value: CreateJobFormState[Key]) {
    setFormState((current) => ({ ...current, [key]: value }));
  }

  function setCustomerId(customerId: string) {
    setFormState((current) => ({
      ...current,
      customerId,
      serviceLocationId: '',
      airconUnitId: '',
    }));
    if (customerId) {
      callbacks.onCustomerSelected(customerId);
    } else {
      callbacks.onCustomerCleared();
    }
  }

  function setServiceLocationId(serviceLocationId: string) {
    setFormState((current) => ({
      ...current,
      serviceLocationId,
      airconUnitId: '',
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!derived.isFormComplete) {
      setSuccess(null);
      setError('กรุณาเลือกข้อมูลให้ครบก่อนบันทึกงาน');
      return;
    }

    setIsSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      const result = await createJob({
        branchId: derived.selectedCustomer?.branchId,
        customerId: formState.customerId,
        serviceLocationId: formState.serviceLocationId,
        airconUnitId: formState.airconUnitId || undefined,
        technicianId: formState.technicianId,
        serviceType: formState.serviceType,
        scheduledStart: new Date(formState.scheduledStart).toISOString(),
      });

      setSuccess(result);
      setFormState(INITIAL_CREATE_JOB_FORM_STATE);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'สร้างงานไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    formState,
    derived,
    isSubmitting,
    success,
    error,
    handleSubmit,
    applyPrefill: (prefill: Pick<CreateJobFormState, 'customerId' | 'serviceLocationId' | 'airconUnitId'>) =>
      setFormState((current) => ({ ...current, ...prefill })),
    setCustomerId,
    setServiceLocationId,
    setAirconUnitId: (airconUnitId: string) => updateField('airconUnitId', airconUnitId),
    setTechnicianId: (technicianId: string) => updateField('technicianId', technicianId),
    setServiceType: (serviceType: string) => updateField('serviceType', serviceType),
    setScheduledStart: (scheduledStart: string) => updateField('scheduledStart', scheduledStart),
  };
}
