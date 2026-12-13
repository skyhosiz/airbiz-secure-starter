'use client';

import { CreateJobFormFields } from './CreateJobFormFields';
import { getJobStatusLabel } from '../shared/job-status';
import type { CreateJobPrefillIntent, JobFormBootstrap } from './create-job.types';
import { useCreateJobForm } from './useCreateJobForm';
import { useCreateJobPrefill } from './useCreateJobPrefill';
import { useJobFormDependentOptions } from './useJobFormDependentOptions';

type CreateJobFormProps = {
  bootstrap: JobFormBootstrap;
  initialPrefill?: CreateJobPrefillIntent;
};

export function CreateJobForm({ bootstrap, initialPrefill }: CreateJobFormProps) {
  const dependentOptions = useJobFormDependentOptions(bootstrap);
  const form = useCreateJobForm(dependentOptions.options, {
    onCustomerSelected: dependentOptions.loadCustomerRelations,
    onCustomerCleared: dependentOptions.clearCustomerRelations,
  });
  useCreateJobPrefill(initialPrefill, {
    loadPrefillRelations: dependentOptions.loadPrefillRelations,
    applyPrefill: form.applyPrefill,
  });

  function handleCustomerChange(customerId: string) {
    if (customerId) dependentOptions.keepOnlySelectedCustomer(customerId);
    form.setCustomerId(customerId);
  }

  return (
    <section className="card">
      <h2>เพิ่มงาน</h2>
      <CreateJobFormFields
        options={dependentOptions.options}
        customerSearch={dependentOptions.customerSearch}
        relationsState={dependentOptions.relationsState}
        formState={form.formState}
        derived={form.derived}
        isSubmitting={form.isSubmitting}
        onSubmit={form.handleSubmit}
        onCustomerQueryChange={dependentOptions.setCustomerQuery}
        onCustomerChange={handleCustomerChange}
        onServiceLocationChange={form.setServiceLocationId}
        onAirconUnitChange={form.setAirconUnitId}
        onTechnicianChange={form.setTechnicianId}
        onServiceTypeChange={form.setServiceType}
        onScheduledStartChange={form.setScheduledStart}
      />
      {form.success ? (
        <p className="muted">
          สร้างงาน {form.success.serviceType} สำเร็จ (id: {form.success.id}, สถานะ: {getJobStatusLabel(form.success.status)})
        </p>
      ) : null}
      {form.error ? <p style={{ color: '#ffb4b4' }}>{form.error}</p> : null}
    </section>
  );
}
