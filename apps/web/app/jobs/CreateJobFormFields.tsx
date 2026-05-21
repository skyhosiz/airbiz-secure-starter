// RTE: Renders create-job form fields for the jobs route.
// Boundary: presentation-only; receives state, derived options, and callbacks without fetching or refreshing.
'use client';

import type { FormEvent } from 'react';
import { CreateJobCustomerField } from './CreateJobCustomerField';
import { CreateJobDetailsFields } from './CreateJobDetailsFields';
import { CreateJobRelationFields } from './CreateJobRelationFields';
import type { CreateJobFormState, CustomerRelationsState, CustomerSearchState, JobFormOptions } from './create-job.types';
import type { getCreateJobDerivedOptions } from './create-job-options';

type CreateJobDerivedOptions = ReturnType<typeof getCreateJobDerivedOptions>;

type CreateJobFormFieldsProps = {
  options: JobFormOptions;
  customerSearch: CustomerSearchState;
  relationsState: CustomerRelationsState;
  formState: CreateJobFormState;
  derived: CreateJobDerivedOptions;
  isSubmitting: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCustomerQueryChange: (query: string) => void;
  onCustomerChange: (customerId: string) => void;
  onServiceLocationChange: (serviceLocationId: string) => void;
  onAirconUnitChange: (airconUnitId: string) => void;
  onTechnicianChange: (technicianId: string) => void;
  onServiceTypeChange: (serviceType: string) => void;
  onScheduledStartChange: (scheduledStart: string) => void;
};

export function CreateJobFormFields({
  options,
  customerSearch,
  relationsState,
  formState,
  derived,
  isSubmitting,
  onSubmit,
  onCustomerQueryChange,
  onCustomerChange,
  onServiceLocationChange,
  onAirconUnitChange,
  onTechnicianChange,
  onServiceTypeChange,
  onScheduledStartChange,
}: CreateJobFormFieldsProps) {
  return (
    <form onSubmit={onSubmit}>
      <CreateJobCustomerField
        selectedCustomerId={formState.customerId}
        customers={options.customers}
        customerSearch={customerSearch}
        onQueryChange={onCustomerQueryChange}
        onCustomerChange={onCustomerChange}
      />
      <CreateJobRelationFields
        formState={formState}
        derived={derived}
        relationsState={relationsState}
        onServiceLocationChange={onServiceLocationChange}
        onAirconUnitChange={onAirconUnitChange}
      />
      <CreateJobDetailsFields
        formState={formState}
        technicians={options.technicians}
        isSubmitting={isSubmitting}
        isFormComplete={derived.isFormComplete}
        onTechnicianChange={onTechnicianChange}
        onServiceTypeChange={onServiceTypeChange}
        onScheduledStartChange={onScheduledStartChange}
      />
    </form>
  );
}
