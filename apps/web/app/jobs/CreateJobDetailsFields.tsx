// RTE: Renders technician, service type, schedule, and submit controls for create-job.
// Boundary: final form controls only; customer and relation fields live in separate components.
'use client';

import type { CreateJobFormState, JobTechnicianOption } from './create-job.types';

type CreateJobDetailsFieldsProps = {
  formState: CreateJobFormState;
  technicians: JobTechnicianOption[];
  isSubmitting: boolean;
  isFormComplete: boolean;
  onTechnicianChange: (technicianId: string) => void;
  onServiceTypeChange: (serviceType: string) => void;
  onScheduledStartChange: (scheduledStart: string) => void;
};

export function CreateJobDetailsFields({
  formState,
  technicians,
  isSubmitting,
  isFormComplete,
  onTechnicianChange,
  onServiceTypeChange,
  onScheduledStartChange,
}: CreateJobDetailsFieldsProps) {
  return (
    <>
      <div>
        <label htmlFor="jobTechnicianId">ช่าง</label>
        <select id="jobTechnicianId" value={formState.technicianId} onChange={(event) => onTechnicianChange(event.target.value)} required>
          <option value="">เลือกช่าง</option>
          {technicians.map((technician) => (
            <option key={technician.id} value={technician.id}>{technician.fullName}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="jobServiceType">ประเภทงาน</label>
        <input id="jobServiceType" value={formState.serviceType} onChange={(event) => onServiceTypeChange(event.target.value)} required />
      </div>
      <div>
        <label htmlFor="jobScheduledStart">เวลานัด</label>
        <input
          id="jobScheduledStart"
          type="datetime-local"
          value={formState.scheduledStart}
          onChange={(event) => onScheduledStartChange(event.target.value)}
          required
        />
      </div>
      <button className="button" type="submit" disabled={isSubmitting || !isFormComplete}>
        {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกงาน'}
      </button>
    </>
  );
}
