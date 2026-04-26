'use client';

import { CreateJobFormFields } from './CreateJobFormFields';
import type { JobFormOptions } from './create-job.types';
import { useCreateJobForm } from './useCreateJobForm';

type CreateJobFormProps = {
  options: JobFormOptions;
};

export function CreateJobForm({ options }: CreateJobFormProps) {
  const form = useCreateJobForm(options);

  return (
    <section className="card">
      <h2>เพิ่มงาน</h2>
      <CreateJobFormFields
        options={options}
        formState={form.formState}
        derived={form.derived}
        isSubmitting={form.isSubmitting}
        onSubmit={form.handleSubmit}
        onCustomerChange={form.setCustomerId}
        onServiceLocationChange={form.setServiceLocationId}
        onAirconUnitChange={form.setAirconUnitId}
        onTechnicianChange={form.setTechnicianId}
        onServiceTypeChange={form.setServiceType}
        onScheduledStartChange={form.setScheduledStart}
      />
      {form.success ? (
        <p className="muted">
          สร้างงาน {form.success.serviceType} สำเร็จ (id: {form.success.id}, status: {form.success.status})
        </p>
      ) : null}
      {form.error ? <p style={{ color: '#ffb4b4' }}>{form.error}</p> : null}
    </section>
  );
}
