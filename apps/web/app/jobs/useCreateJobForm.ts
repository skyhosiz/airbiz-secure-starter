// RTE: Owns create-job client form state, submit flow, reset behavior, and router refresh.
// Boundary: stateful hook only; field rendering stays in CreateJobFormFields and API transport stays in create-job-api.
'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createJob } from './create-job-api';
import { getCreateJobDerivedOptions } from './create-job-options';
import type { CreateJobFormState, CreateJobResult, JobFormOptions } from './create-job.types';

const INITIAL_FORM_STATE: CreateJobFormState = {
  customerId: '',
  serviceLocationId: '',
  airconUnitId: '',
  technicianId: '',
  serviceType: 'cleaning',
  scheduledStart: '',
};

export function useCreateJobForm(options: JobFormOptions) {
  const router = useRouter();
  const [formState, setFormState] = useState<CreateJobFormState>(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<CreateJobResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const derived = getCreateJobDerivedOptions(options, formState);

  function setCustomerId(customerId: string) {
    setFormState((current) => ({
      ...current,
      customerId,
      serviceLocationId: '',
      airconUnitId: '',
    }));
  }

  function setServiceLocationId(serviceLocationId: string) {
    setFormState((current) => ({
      ...current,
      serviceLocationId,
      airconUnitId: '',
    }));
  }

  function setAirconUnitId(airconUnitId: string) {
    setFormState((current) => ({ ...current, airconUnitId }));
  }

  function setTechnicianId(technicianId: string) {
    setFormState((current) => ({ ...current, technicianId }));
  }

  function setServiceType(serviceType: string) {
    setFormState((current) => ({ ...current, serviceType }));
  }

  function setScheduledStart(scheduledStart: string) {
    setFormState((current) => ({ ...current, scheduledStart }));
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
      setFormState(INITIAL_FORM_STATE);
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
    setCustomerId,
    setServiceLocationId,
    setAirconUnitId,
    setTechnicianId,
    setServiceType,
    setScheduledStart,
  };
}
